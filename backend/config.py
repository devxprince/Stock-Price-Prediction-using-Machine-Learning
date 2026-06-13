"""
Configuration for the Stock Price Prediction System.
"""
import os

class Config:
    """Base configuration."""
    SECRET_KEY = os.environ.get('SECRET_KEY', 'stock-predictor-secret-key-2024')
    
    # MongoDB
    MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/stock_predictor')
    
    # CORS
    CORS_ORIGINS = ['http://localhost:5173', 'http://localhost:3000']
    
    # Model parameters
    LSTM_LOOKBACK = 60          # Days of history for LSTM input
    LSTM_EPOCHS = 50            # Training epochs
    LSTM_BATCH_SIZE = 32        # Batch size
    LSTM_UNITS_1 = 128          # First LSTM layer units
    LSTM_UNITS_2 = 64           # Second LSTM layer units
    RF_ESTIMATORS = 100         # Random Forest trees
    PREDICTION_DAYS = 30        # Days to predict into future
    
    # Data parameters
    HISTORY_YEARS = 5           # Years of historical data to fetch
    CACHE_TTL_HOURS = 24        # Cache time-to-live
    
    # Supported stocks with display names
    POPULAR_STOCKS = {
        'RELIANCE.NS': {'name': 'Reliance Industries', 'sector': 'Energy'},
        'TCS.NS': {'name': 'Tata Consultancy Services', 'sector': 'IT'},
        'INFY.NS': {'name': 'Infosys', 'sector': 'IT'},
        'HDFCBANK.NS': {'name': 'HDFC Bank', 'sector': 'Banking'},
        'ICICIBANK.NS': {'name': 'ICICI Bank', 'sector': 'Banking'},
        'HINDUNILVR.NS': {'name': 'Hindustan Unilever', 'sector': 'FMCG'},
        'SBIN.NS': {'name': 'State Bank of India', 'sector': 'Banking'},
        'BHARTIARTL.NS': {'name': 'Bharti Airtel', 'sector': 'Telecom'},
        'ITC.NS': {'name': 'ITC Limited', 'sector': 'FMCG'},
        'WIPRO.NS': {'name': 'Wipro', 'sector': 'IT'},
        'AAPL': {'name': 'Apple Inc.', 'sector': 'Technology'},
        'GOOGL': {'name': 'Alphabet Inc.', 'sector': 'Technology'},
        'MSFT': {'name': 'Microsoft Corp.', 'sector': 'Technology'},
        'AMZN': {'name': 'Amazon.com Inc.', 'sector': 'E-Commerce'},
        'TSLA': {'name': 'Tesla Inc.', 'sector': 'Automotive'},
    }


class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True


class ProductionConfig(Config):
    """Production configuration."""
    DEBUG = False
