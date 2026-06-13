"""
Technical indicator calculations for stock analysis.
"""
import pandas as pd
import numpy as np


class IndicatorService:
    """Service for computing technical indicators."""
    
    @staticmethod
    def calculate_sma(df, periods=[20, 50, 200]):
        """Calculate Simple Moving Averages."""
        result = {}
        for period in periods:
            key = f'sma_{period}'
            if len(df) >= period:
                sma = df['close'].rolling(window=period).mean()
                result[key] = [
                    {'date': row['date'].strftime('%Y-%m-%d') if hasattr(row['date'], 'strftime') else str(row['date']),
                     'value': round(float(val), 2)}
                    for _, (row, val) in enumerate(zip(df.to_dict('records'), sma))
                    if not np.isnan(val)
                ]
            else:
                result[key] = []
        return result
    
    @staticmethod
    def calculate_ema(df, periods=[12, 26]):
        """Calculate Exponential Moving Averages."""
        result = {}
        for period in periods:
            key = f'ema_{period}'
            if len(df) >= period:
                ema = df['close'].ewm(span=period, adjust=False).mean()
                result[key] = [
                    {'date': row['date'].strftime('%Y-%m-%d') if hasattr(row['date'], 'strftime') else str(row['date']),
                     'value': round(float(val), 2)}
                    for _, (row, val) in enumerate(zip(df.to_dict('records'), ema))
                    if not np.isnan(val)
                ]
            else:
                result[key] = []
        return result
    
    @staticmethod
    def calculate_rsi(df, period=14):
        """
        Calculate Relative Strength Index.
        RSI = 100 - (100 / (1 + RS))
        RS = Average Gain / Average Loss
        """
        if len(df) < period + 1:
            return {'values': [], 'current': 50, 'signal': 'neutral'}
        
        delta = df['close'].diff()
        gain = delta.where(delta > 0, 0.0)
        loss = -delta.where(delta < 0, 0.0)
        
        avg_gain = gain.rolling(window=period, min_periods=period).mean()
        avg_loss = loss.rolling(window=period, min_periods=period).mean()
        
        rs = avg_gain / avg_loss
        rsi = 100.0 - (100.0 / (1.0 + rs))
        
        rsi_values = [
            {'date': row['date'].strftime('%Y-%m-%d') if hasattr(row['date'], 'strftime') else str(row['date']),
             'value': round(float(val), 2)}
            for _, (row, val) in enumerate(zip(df.to_dict('records'), rsi))
            if not np.isnan(val)
        ]
        
        current_rsi = float(rsi.iloc[-1]) if not np.isnan(rsi.iloc[-1]) else 50
        
        if current_rsi < 30:
            signal = 'oversold'
        elif current_rsi > 70:
            signal = 'overbought'
        else:
            signal = 'neutral'
        
        return {
            'values': rsi_values,
            'current': round(current_rsi, 2),
            'signal': signal,
            'period': period
        }
    
    @staticmethod
    def calculate_macd(df, fast=12, slow=26, signal=9):
        """
        Calculate MACD (Moving Average Convergence Divergence).
        MACD Line = EMA(12) - EMA(26)
        Signal Line = EMA(9) of MACD Line
        Histogram = MACD Line - Signal Line
        """
        if len(df) < slow + signal:
            return {'macd': [], 'signal_line': [], 'histogram': [], 'current_signal': 'neutral'}
        
        ema_fast = df['close'].ewm(span=fast, adjust=False).mean()
        ema_slow = df['close'].ewm(span=slow, adjust=False).mean()
        
        macd_line = ema_fast - ema_slow
        signal_line = macd_line.ewm(span=signal, adjust=False).mean()
        histogram = macd_line - signal_line
        
        dates = df['date']
        
        def format_series(series):
            return [
                {'date': d.strftime('%Y-%m-%d') if hasattr(d, 'strftime') else str(d),
                 'value': round(float(v), 2)}
                for d, v in zip(dates, series)
                if not np.isnan(v)
            ]
        
        # Determine signal
        current_macd = float(macd_line.iloc[-1])
        current_signal = float(signal_line.iloc[-1])
        prev_macd = float(macd_line.iloc[-2])
        prev_signal = float(signal_line.iloc[-2])
        
        if prev_macd <= prev_signal and current_macd > current_signal:
            macd_signal = 'bullish_crossover'
        elif prev_macd >= prev_signal and current_macd < current_signal:
            macd_signal = 'bearish_crossover'
        elif current_macd > current_signal:
            macd_signal = 'bullish'
        else:
            macd_signal = 'bearish'
        
        return {
            'macd': format_series(macd_line),
            'signal_line': format_series(signal_line),
            'histogram': format_series(histogram),
            'current_signal': macd_signal
        }
    
    @staticmethod
    def calculate_bollinger_bands(df, period=20, std_dev=2):
        """
        Calculate Bollinger Bands.
        Middle Band = SMA(20)
        Upper Band = SMA(20) + 2 * STD(20)
        Lower Band = SMA(20) - 2 * STD(20)
        """
        if len(df) < period:
            return {'upper': [], 'middle': [], 'lower': []}
        
        sma = df['close'].rolling(window=period).mean()
        std = df['close'].rolling(window=period).std()
        
        upper = sma + (std_dev * std)
        lower = sma - (std_dev * std)
        
        dates = df['date']
        
        def format_band(series):
            return [
                {'date': d.strftime('%Y-%m-%d') if hasattr(d, 'strftime') else str(d),
                 'value': round(float(v), 2)}
                for d, v in zip(dates, series)
                if not np.isnan(v)
            ]
        
        return {
            'upper': format_band(upper),
            'middle': format_band(sma),
            'lower': format_band(lower)
        }
    
    @classmethod
    def get_all_indicators(cls, df):
        """Calculate all technical indicators for a stock."""
        return {
            'sma': cls.calculate_sma(df),
            'ema': cls.calculate_ema(df),
            'rsi': cls.calculate_rsi(df),
            'macd': cls.calculate_macd(df),
            'bollinger': cls.calculate_bollinger_bands(df)
        }
