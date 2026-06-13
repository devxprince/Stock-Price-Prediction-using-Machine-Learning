"""
ML model definitions for stock price prediction.
"""
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from config import Config


def build_linear_regression():
    """Build a Linear Regression model."""
    return LinearRegression()


def build_random_forest():
    """Build a Random Forest Regressor model."""
    return RandomForestRegressor(
        n_estimators=Config.RF_ESTIMATORS,
        max_depth=20,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )


def build_lstm_model(input_shape):
    """
    Build an LSTM model for time series prediction.
    
    Architecture:
    - LSTM(128) → Dropout(0.2)
    - LSTM(64) → Dropout(0.2)
    - Dense(25) → Dense(1)
    """
    try:
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.layers import LSTM, Dense, Dropout
        from tensorflow.keras.optimizers import Adam
        
        model = Sequential([
            LSTM(Config.LSTM_UNITS_1, return_sequences=True, input_shape=input_shape),
            Dropout(0.2),
            LSTM(Config.LSTM_UNITS_2, return_sequences=False),
            Dropout(0.2),
            Dense(25, activation='relu'),
            Dense(1)
        ])
        
        model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='mean_squared_error'
        )
        
        return model
    except ImportError:
        print("[WARN] TensorFlow not available. LSTM model will be skipped.")
        return None
