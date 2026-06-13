"""
Stock data API routes.
"""
from flask import Blueprint, request, jsonify, current_app
from app.services.stock_service import StockService
from app.services.indicator_service import IndicatorService

stock_bp = Blueprint('stocks', __name__)


@stock_bp.route('/search', methods=['GET'])
def search_stocks():
    """Search stocks by name or ticker."""
    query = request.args.get('q', '').strip()
    if not query or len(query) < 1:
        return jsonify({'error': 'Query parameter "q" is required'}), 400
    
    service = StockService(current_app.db)
    results = service.search_stocks(query)
    
    return jsonify({
        'query': query,
        'count': len(results),
        'results': results
    })


@stock_bp.route('/<ticker>/info', methods=['GET'])
def get_stock_info(ticker):
    """Get company information for a stock."""
    service = StockService(current_app.db)
    info = service.get_stock_info(ticker)
    
    if 'error' in info:
        return jsonify(info), 404
    
    return jsonify(info)


@stock_bp.route('/<ticker>/history', methods=['GET'])
def get_stock_history(ticker):
    """Get historical price data for a stock."""
    period = request.args.get('period', '5y')
    valid_periods = ['1mo', '3mo', '6mo', '1y', '2y', '5y', 'max']
    
    if period not in valid_periods:
        return jsonify({'error': f'Invalid period. Use one of: {valid_periods}'}), 400
    
    service = StockService(current_app.db)
    history = service.get_history_json(ticker, period)
    
    if not history:
        return jsonify({'error': f'No data found for {ticker}'}), 404
    
    return jsonify({
        'ticker': ticker,
        'period': period,
        'count': len(history),
        'data': history
    })


@stock_bp.route('/<ticker>/indicators', methods=['GET'])
def get_indicators(ticker):
    """Get technical indicators for a stock."""
    service = StockService(current_app.db)
    df = service.get_historical_data(ticker)
    
    if df is None:
        return jsonify({'error': f'No data found for {ticker}'}), 404
    
    indicators = IndicatorService.get_all_indicators(df)
    
    return jsonify({
        'ticker': ticker,
        'indicators': indicators
    })


@stock_bp.route('/popular', methods=['GET'])
def get_popular_stocks():
    """Get list of popular/supported stocks."""
    from config import Config
    
    stocks = [
        {'ticker': ticker, 'name': info['name'], 'sector': info['sector']}
        for ticker, info in Config.POPULAR_STOCKS.items()
    ]
    
    return jsonify({
        'count': len(stocks),
        'stocks': stocks
    })
