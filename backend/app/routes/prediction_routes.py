"""
ML prediction API routes.
"""
from flask import Blueprint, jsonify, current_app
from app.services.prediction_service import PredictionService

prediction_bp = Blueprint('predictions', __name__)


@prediction_bp.route('/<ticker>', methods=['POST'])
def predict_stock(ticker):
    """
    Run ML prediction pipeline for a stock.
    Trains all 3 models and returns predictions + metrics.
    """
    try:
        service = PredictionService(current_app.db)
        results = service.predict(ticker)
        
        if 'error' in results:
            return jsonify(results), 400
        
        return jsonify(results)
    
    except Exception as e:
        return jsonify({
            'error': f'Prediction failed for {ticker}: {str(e)}',
            'ticker': ticker
        }), 500


@prediction_bp.route('/<ticker>/recommendation', methods=['GET'])
def get_recommendation(ticker):
    """
    Get Buy/Hold/Sell recommendation for a stock.
    Uses technical indicators only (fast, no model training).
    """
    try:
        from app.services.stock_service import StockService
        from app.services.indicator_service import IndicatorService
        import numpy as np
        
        stock_service = StockService(current_app.db)
        df = stock_service.get_historical_data(ticker)
        
        if df is None:
            return jsonify({'error': f'No data found for {ticker}'}), 404
        
        # Get indicator signals
        rsi_data = IndicatorService.calculate_rsi(df)
        macd_data = IndicatorService.calculate_macd(df)
        
        signals = []
        
        # RSI
        current_rsi = rsi_data['current']
        if current_rsi < 30:
            signals.append(('buy', f'RSI oversold ({current_rsi:.1f})'))
        elif current_rsi > 70:
            signals.append(('sell', f'RSI overbought ({current_rsi:.1f})'))
        else:
            signals.append(('hold', f'RSI neutral ({current_rsi:.1f})'))
        
        # MACD
        macd_signal = macd_data['current_signal']
        if 'bullish' in macd_signal:
            signals.append(('buy', f'MACD {macd_signal.replace("_", " ")}'))
        elif 'bearish' in macd_signal:
            signals.append(('sell', f'MACD {macd_signal.replace("_", " ")}'))
        
        # Moving average trend
        if len(df) >= 50:
            ma_20 = df['close'].rolling(20).mean().iloc[-1]
            ma_50 = df['close'].rolling(50).mean().iloc[-1]
            current_price = df['close'].iloc[-1]
            
            if current_price > ma_20 > ma_50:
                signals.append(('buy', 'Price above MA20 and MA50 (uptrend)'))
            elif current_price < ma_20 < ma_50:
                signals.append(('sell', 'Price below MA20 and MA50 (downtrend)'))
            else:
                signals.append(('hold', 'Mixed moving average signals'))
        
        # Aggregate
        buy_count = sum(1 for s, _ in signals if s == 'buy')
        sell_count = sum(1 for s, _ in signals if s == 'sell')
        
        if buy_count > sell_count:
            action = 'BUY'
            confidence = min(90, 50 + (buy_count * 15))
        elif sell_count > buy_count:
            action = 'SELL'
            confidence = min(90, 50 + (sell_count * 15))
        else:
            action = 'HOLD'
            confidence = 55
        
        return jsonify({
            'ticker': ticker,
            'action': action,
            'confidence': confidence,
            'signals': [{'type': s, 'reason': r} for s, r in signals],
            'rsi': round(current_rsi, 2),
            'macd_signal': macd_signal
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500
