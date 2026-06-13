"""
Prediction service - trains ML models and generates stock price predictions.
"""
import os
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error
import joblib
from datetime import datetime, timedelta

from config import Config
from app.models.ml_models import build_linear_regression, build_random_forest, build_lstm_model
from app.services.stock_service import StockService
from app.services.indicator_service import IndicatorService


class PredictionService:
    """Service for training models and generating predictions."""
    
    MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'trained_models')
    
    def __init__(self, db=None):
        self.db = db
        self.stock_service = StockService(db)
        os.makedirs(self.MODEL_DIR, exist_ok=True)
    
    def _prepare_features(self, df):
        """Prepare feature matrix from stock data."""
        data = df.copy()
        
        # Add technical indicators as features
        data['ma_20'] = data['close'].rolling(window=20).mean()
        data['ma_50'] = data['close'].rolling(window=50).mean()
        data['rsi'] = self._compute_rsi(data['close'])
        data['ema_12'] = data['close'].ewm(span=12, adjust=False).mean()
        data['ema_26'] = data['close'].ewm(span=26, adjust=False).mean()
        data['macd'] = data['ema_12'] - data['ema_26']
        data['volatility'] = data['close'].rolling(window=20).std()
        data['price_change'] = data['close'].pct_change()
        data['volume_change'] = data['volume'].pct_change()
        
        # Drop NaN rows (from rolling calculations)
        data = data.dropna()
        
        return data
    
    @staticmethod
    def _compute_rsi(series, period=14):
        """Compute RSI for a pandas Series."""
        delta = series.diff()
        gain = delta.where(delta > 0, 0.0)
        loss = -delta.where(delta < 0, 0.0)
        avg_gain = gain.rolling(window=period, min_periods=period).mean()
        avg_loss = loss.rolling(window=period, min_periods=period).mean()
        rs = avg_gain / avg_loss
        return 100.0 - (100.0 / (1.0 + rs))
    
    def _train_sklearn_model(self, model, X_train, y_train, X_test, y_test):
        """Train a scikit-learn model and return metrics."""
        model.fit(X_train, y_train)
        predictions = model.predict(X_test)
        
        rmse = float(np.sqrt(mean_squared_error(y_test, predictions)))
        mae = float(mean_absolute_error(y_test, predictions))
        
        return model, predictions, rmse, mae
    
    def _train_lstm(self, X_train, y_train, X_test, y_test, scaler):
        """Train LSTM model and return metrics."""
        try:
            lookback = Config.LSTM_LOOKBACK
            
            # Reshape for LSTM [samples, timesteps, features]
            X_train_lstm = []
            y_train_lstm = []
            
            for i in range(lookback, len(X_train)):
                X_train_lstm.append(X_train[i - lookback:i])
                y_train_lstm.append(y_train[i])
            
            X_train_lstm = np.array(X_train_lstm)
            y_train_lstm = np.array(y_train_lstm)
            
            if len(X_train_lstm) == 0:
                return None, None, float('inf'), float('inf')
            
            # Build model
            model = build_lstm_model((X_train_lstm.shape[1], X_train_lstm.shape[2]))
            if model is None:
                return None, None, float('inf'), float('inf')
            
            # Train
            model.fit(
                X_train_lstm, y_train_lstm,
                epochs=Config.LSTM_EPOCHS,
                batch_size=Config.LSTM_BATCH_SIZE,
                validation_split=0.1,
                verbose=0
            )
            
            # Predict on test set
            X_test_lstm = []
            y_test_lstm = []
            
            # Combine train and test for sequential lookback
            all_X = np.concatenate([X_train, X_test], axis=0)
            all_y = np.concatenate([y_train, y_test], axis=0)
            
            test_start = len(X_train)
            for i in range(test_start, len(all_X)):
                if i >= lookback:
                    X_test_lstm.append(all_X[i - lookback:i])
                    y_test_lstm.append(all_y[i])
            
            if len(X_test_lstm) == 0:
                return model, None, float('inf'), float('inf')
            
            X_test_lstm = np.array(X_test_lstm)
            y_test_lstm = np.array(y_test_lstm)
            
            predictions = model.predict(X_test_lstm, verbose=0).flatten()
            
            rmse = float(np.sqrt(mean_squared_error(y_test_lstm, predictions)))
            mae = float(mean_absolute_error(y_test_lstm, predictions))
            
            return model, predictions, rmse, mae
            
        except Exception as e:
            print(f"LSTM training error: {e}")
            return None, None, float('inf'), float('inf')
    
    def predict(self, ticker):
        """
        Run full prediction pipeline for a stock.
        Returns predictions from all 3 models + metrics.
        """
        # 1. Fetch data
        df = self.stock_service.get_historical_data(ticker)
        if df is None or len(df) < 100:
            return {'error': f'Insufficient data for {ticker}. Need at least 100 data points.'}
        
        # 2. Prepare features
        data = self._prepare_features(df)
        
        feature_cols = ['open', 'high', 'low', 'close', 'volume', 'ma_20', 'ma_50',
                       'rsi', 'macd', 'volatility', 'price_change', 'volume_change']
        
        # Scale features
        scaler_X = MinMaxScaler()
        scaler_y = MinMaxScaler()
        
        X = data[feature_cols].values
        y = data['close'].values.reshape(-1, 1)
        dates = data['date'].values
        
        X_scaled = scaler_X.fit_transform(X)
        y_scaled = scaler_y.fit_transform(y).flatten()
        
        # 3. Train/test split (80/20)
        split_idx = int(len(X_scaled) * 0.8)
        X_train = X_scaled[:split_idx]
        X_test = X_scaled[split_idx:]
        y_train = y_scaled[:split_idx]
        y_test = y_scaled[split_idx:]
        test_dates = dates[split_idx:]
        
        results = {
            'ticker': ticker,
            'total_data_points': len(data),
            'train_size': split_idx,
            'test_size': len(X_test),
            'models': {}
        }
        
        # 4. Train Linear Regression
        lr_model, lr_preds, lr_rmse, lr_mae = self._train_sklearn_model(
            build_linear_regression(), X_train, y_train, X_test, y_test
        )
        
        # Inverse transform predictions
        lr_preds_actual = scaler_y.inverse_transform(lr_preds.reshape(-1, 1)).flatten()
        y_test_actual = scaler_y.inverse_transform(y_test.reshape(-1, 1)).flatten()
        
        lr_rmse_actual = float(np.sqrt(mean_squared_error(y_test_actual, lr_preds_actual)))
        lr_mae_actual = float(mean_absolute_error(y_test_actual, lr_preds_actual))
        
        results['models']['linear_regression'] = {
            'rmse': round(lr_rmse_actual, 2),
            'mae': round(lr_mae_actual, 2),
            'predictions': [
                {'date': pd.Timestamp(d).strftime('%Y-%m-%d'), 'predicted': round(float(p), 2), 'actual': round(float(a), 2)}
                for d, p, a in zip(test_dates, lr_preds_actual, y_test_actual)
            ]
        }
        
        # 5. Train Random Forest
        rf_model, rf_preds, rf_rmse, rf_mae = self._train_sklearn_model(
            build_random_forest(), X_train, y_train, X_test, y_test
        )
        
        rf_preds_actual = scaler_y.inverse_transform(rf_preds.reshape(-1, 1)).flatten()
        rf_rmse_actual = float(np.sqrt(mean_squared_error(y_test_actual, rf_preds_actual)))
        rf_mae_actual = float(mean_absolute_error(y_test_actual, rf_preds_actual))
        
        results['models']['random_forest'] = {
            'rmse': round(rf_rmse_actual, 2),
            'mae': round(rf_mae_actual, 2),
            'predictions': [
                {'date': pd.Timestamp(d).strftime('%Y-%m-%d'), 'predicted': round(float(p), 2), 'actual': round(float(a), 2)}
                for d, p, a in zip(test_dates, rf_preds_actual, y_test_actual)
            ]
        }
        
        # 6. Train LSTM
        lstm_model, lstm_preds, lstm_rmse, lstm_mae = self._train_lstm(
            X_train, y_train, X_test, y_test, scaler_y
        )
        
        if lstm_preds is not None:
            lstm_preds_actual = scaler_y.inverse_transform(lstm_preds.reshape(-1, 1)).flatten()
            lstm_rmse_actual = float(np.sqrt(mean_squared_error(
                y_test_actual[-len(lstm_preds_actual):], lstm_preds_actual
            )))
            lstm_mae_actual = float(mean_absolute_error(
                y_test_actual[-len(lstm_preds_actual):], lstm_preds_actual
            ))
            
            lstm_test_dates = test_dates[-len(lstm_preds_actual):]
            results['models']['lstm'] = {
                'rmse': round(lstm_rmse_actual, 2),
                'mae': round(lstm_mae_actual, 2),
                'predictions': [
                    {'date': pd.Timestamp(d).strftime('%Y-%m-%d'), 'predicted': round(float(p), 2), 'actual': round(float(a), 2)}
                    for d, p, a in zip(lstm_test_dates, lstm_preds_actual, y_test_actual[-len(lstm_preds_actual):])
                ]
            }
        else:
            results['models']['lstm'] = {
                'rmse': None,
                'mae': None,
                'predictions': [],
                'note': 'LSTM model could not be trained (TensorFlow may not be available)'
            }
        
        # 7. Generate future predictions (30 days)
        results['forecast'] = self._generate_forecast(
            data, X_scaled, y_scaled, scaler_X, scaler_y,
            lr_model, rf_model, lstm_model, feature_cols
        )
        
        # 8. Generate recommendation
        results['recommendation'] = self._generate_recommendation(data, results)
        
        # Save scalers
        joblib.dump(scaler_X, os.path.join(self.MODEL_DIR, f'{ticker}_scaler_X.pkl'))
        joblib.dump(scaler_y, os.path.join(self.MODEL_DIR, f'{ticker}_scaler_y.pkl'))
        
        return results
    
    def _generate_forecast(self, data, X_scaled, y_scaled, scaler_X, scaler_y,
                           lr_model, rf_model, lstm_model, feature_cols):
        """Generate 30-day future price forecast."""
        forecast_days = Config.PREDICTION_DAYS
        last_date = pd.Timestamp(data['date'].iloc[-1])
        
        forecast = []
        
        # Use last known features for simple extrapolation
        last_features = X_scaled[-1:].copy()
        
        for i in range(forecast_days):
            future_date = last_date + timedelta(days=i + 1)
            # Skip weekends
            while future_date.weekday() >= 5:
                future_date += timedelta(days=1)
            
            day_forecast = {'date': future_date.strftime('%Y-%m-%d')}
            
            # Linear Regression forecast
            lr_pred = lr_model.predict(last_features)[0]
            day_forecast['linear_regression'] = round(float(
                scaler_y.inverse_transform([[lr_pred]])[0][0]
            ), 2)
            
            # Random Forest forecast
            rf_pred = rf_model.predict(last_features)[0]
            day_forecast['random_forest'] = round(float(
                scaler_y.inverse_transform([[rf_pred]])[0][0]
            ), 2)
            
            # LSTM forecast (if available)
            if lstm_model is not None:
                try:
                    lookback = Config.LSTM_LOOKBACK
                    if len(X_scaled) >= lookback:
                        lstm_input = X_scaled[-lookback:].reshape(1, lookback, X_scaled.shape[1])
                        lstm_pred = lstm_model.predict(lstm_input, verbose=0)[0][0]
                        day_forecast['lstm'] = round(float(
                            scaler_y.inverse_transform([[lstm_pred]])[0][0]
                        ), 2)
                    else:
                        day_forecast['lstm'] = None
                except Exception:
                    day_forecast['lstm'] = None
            else:
                day_forecast['lstm'] = None
            
            # Average of available models
            preds = [v for k, v in day_forecast.items() 
                    if k != 'date' and v is not None]
            day_forecast['ensemble'] = round(np.mean(preds), 2) if preds else None
            
            forecast.append(day_forecast)
        
        return forecast
    
    def _generate_recommendation(self, data, results):
        """Generate Buy/Hold/Sell recommendation based on indicators and predictions."""
        signals = []
        
        # RSI signal
        rsi_data = IndicatorService.calculate_rsi(data)
        current_rsi = rsi_data['current']
        
        if current_rsi < 30:
            signals.append(('buy', 'RSI indicates oversold conditions'))
        elif current_rsi > 70:
            signals.append(('sell', 'RSI indicates overbought conditions'))
        else:
            signals.append(('hold', f'RSI is neutral at {current_rsi:.1f}'))
        
        # MACD signal
        macd_data = IndicatorService.calculate_macd(data)
        macd_signal = macd_data['current_signal']
        
        if 'bullish' in macd_signal:
            signals.append(('buy', f'MACD shows {macd_signal.replace("_", " ")}'))
        elif 'bearish' in macd_signal:
            signals.append(('sell', f'MACD shows {macd_signal.replace("_", " ")}'))
        
        # Forecast trend signal
        forecast = results.get('forecast', [])
        if len(forecast) >= 2:
            current_price = float(data['close'].iloc[-1])
            
            # Use ensemble prediction if available
            future_prices = [f.get('ensemble') or f.get('random_forest') for f in forecast if f.get('ensemble') or f.get('random_forest')]
            
            if future_prices:
                avg_future = np.mean(future_prices[-5:])  # Last 5 days of forecast
                pct_change = ((avg_future - current_price) / current_price) * 100
                
                if pct_change > 3:
                    signals.append(('buy', f'Models predict {pct_change:.1f}% upside'))
                elif pct_change < -3:
                    signals.append(('sell', f'Models predict {abs(pct_change):.1f}% downside'))
                else:
                    signals.append(('hold', f'Models predict {pct_change:.1f}% change (neutral)'))
        
        # Aggregate signals
        buy_count = sum(1 for s, _ in signals if s == 'buy')
        sell_count = sum(1 for s, _ in signals if s == 'sell')
        
        if buy_count > sell_count:
            recommendation = 'BUY'
            confidence = min(95, 50 + (buy_count * 15))
        elif sell_count > buy_count:
            recommendation = 'SELL'
            confidence = min(95, 50 + (sell_count * 15))
        else:
            recommendation = 'HOLD'
            confidence = 60
        
        return {
            'action': recommendation,
            'confidence': confidence,
            'signals': [{'type': s, 'reason': r} for s, r in signals],
            'rsi': current_rsi,
            'macd_signal': macd_signal
        }
