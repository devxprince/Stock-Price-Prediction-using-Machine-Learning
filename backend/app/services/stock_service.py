"""
Stock data service - fetches and processes stock data from Yahoo Finance.
"""
import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from config import Config


class StockService:
    """Service for fetching and managing stock data."""
    
    def __init__(self, db=None):
        self.db = db
    
    def search_stocks(self, query):
        """Search stocks by name or ticker symbol."""
        query = query.upper().strip()
        results = []
        
        for ticker, info in Config.POPULAR_STOCKS.items():
            if (query in ticker.upper() or 
                query in info['name'].upper() or
                query in info.get('sector', '').upper()):
                results.append({
                    'ticker': ticker,
                    'name': info['name'],
                    'sector': info.get('sector', 'N/A')
                })
        
        # If no match in popular stocks, try yfinance lookup
        if not results and len(query) >= 2:
            try:
                # Try direct ticker lookup
                stock = yf.Ticker(query)
                info = stock.info
                if info and info.get('shortName'):
                    results.append({
                        'ticker': query,
                        'name': info.get('shortName', query),
                        'sector': info.get('sector', 'N/A')
                    })
                # Also try with .NS suffix for Indian stocks
                if not query.endswith('.NS'):
                    stock_ns = yf.Ticker(f"{query}.NS")
                    info_ns = stock_ns.info
                    if info_ns and info_ns.get('shortName'):
                        results.append({
                            'ticker': f"{query}.NS",
                            'name': info_ns.get('shortName', query),
                            'sector': info_ns.get('sector', 'N/A')
                        })
            except Exception:
                pass
        
        return results
    
    def get_stock_info(self, ticker):
        """Get company information for a stock."""
        try:
            stock = yf.Ticker(ticker)
            info = stock.info
            
            # Check popular stocks first for display name
            popular = Config.POPULAR_STOCKS.get(ticker, {})
            
            return {
                'ticker': ticker,
                'name': popular.get('name') or info.get('shortName', ticker),
                'sector': popular.get('sector') or info.get('sector', 'N/A'),
                'industry': info.get('industry', 'N/A'),
                'marketCap': info.get('marketCap', 0),
                'currentPrice': info.get('currentPrice') or info.get('regularMarketPrice', 0),
                'previousClose': info.get('previousClose', 0),
                'dayHigh': info.get('dayHigh', 0),
                'dayLow': info.get('dayLow', 0),
                'fiftyTwoWeekHigh': info.get('fiftyTwoWeekHigh', 0),
                'fiftyTwoWeekLow': info.get('fiftyTwoWeekLow', 0),
                'volume': info.get('volume', 0),
                'avgVolume': info.get('averageVolume', 0),
                'pe': info.get('trailingPE', 0),
                'eps': info.get('trailingEps', 0),
                'dividend': info.get('dividendYield', 0),
                'beta': info.get('beta', 0),
                'currency': info.get('currency', 'INR'),
            }
        except Exception as e:
            return {'error': str(e), 'ticker': ticker}
    
    def get_historical_data(self, ticker, period='5y'):
        """
        Fetch historical stock data.
        Returns cleaned DataFrame with OHLCV data.
        """
        try:
            stock = yf.Ticker(ticker)
            df = stock.history(period=period)
            
            if df.empty:
                return None
            
            # Clean the data
            df = df.reset_index()
            df = df.rename(columns={
                'Date': 'date',
                'Open': 'open',
                'High': 'high',
                'Low': 'low',
                'Close': 'close',
                'Volume': 'volume'
            })
            
            # Keep only needed columns
            df = df[['date', 'open', 'high', 'low', 'close', 'volume']]
            
            # Remove timezone info for JSON serialization
            df['date'] = pd.to_datetime(df['date']).dt.tz_localize(None)
            
            # Drop NaN rows
            df = df.dropna()
            
            return df
            
        except Exception as e:
            print(f"Error fetching data for {ticker}: {e}")
            return None
    
    def get_history_json(self, ticker, period='5y'):
        """Get historical data as JSON-serializable list."""
        df = self.get_historical_data(ticker, period)
        if df is None:
            return []
        
        records = []
        for _, row in df.iterrows():
            records.append({
                'date': row['date'].strftime('%Y-%m-%d'),
                'open': round(float(row['open']), 2),
                'high': round(float(row['high']), 2),
                'low': round(float(row['low']), 2),
                'close': round(float(row['close']), 2),
                'volume': int(row['volume'])
            })
        
        return records
