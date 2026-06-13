"""
Flask application factory.
"""
from flask import Flask
from flask_cors import CORS
from config import Config


def create_app(config_class=Config):
    """Create and configure the Flask application."""
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    # Enable CORS
    CORS(app, origins=config_class.CORS_ORIGINS)
    
    # Try MongoDB connection (optional - app works without it)
    try:
        from pymongo import MongoClient
        client = MongoClient(app.config['MONGO_URI'], serverSelectionTimeoutMS=3000)
        client.server_info()  # Test connection
        app.db = client.get_database()
        print("[OK] MongoDB connected successfully")
    except Exception as e:
        print(f"[WARN] MongoDB not available: {e}")
        print("   App will run without caching (data fetched fresh each time)")
        app.db = None
    
    # Register blueprints
    from app.routes.stock_routes import stock_bp
    from app.routes.prediction_routes import prediction_bp
    
    app.register_blueprint(stock_bp, url_prefix='/api/stocks')
    app.register_blueprint(prediction_bp, url_prefix='/api/predict')
    
    # Health check route
    @app.route('/api/health')
    def health():
        return {
            'status': 'healthy',
            'service': 'Stock Price Prediction API',
            'mongodb': app.db is not None
        }
    
    return app
