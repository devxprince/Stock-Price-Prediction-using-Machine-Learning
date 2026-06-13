"""
Entry point for the Stock Price Prediction API.
"""
from app import create_app

app = create_app()

if __name__ == '__main__':
    print("[START] Stock Price Prediction API starting...")
    print("[INFO] Server running at http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
