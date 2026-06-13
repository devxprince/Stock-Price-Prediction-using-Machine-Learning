# 📈 StockSense AI — Smart Stock Price Prediction System

A full-stack Machine Learning web application that predicts future stock prices using historical market data, provides technical indicator analysis, and delivers Buy/Hold/Sell recommendations via an interactive dashboard.

![License](https://img.shields.io/badge/license-MIT-green)
![Python](https://img.shields.io/badge/python-3.10+-blue)
![React](https://img.shields.io/badge/react-19-cyan)

---

## ✨ Features

- **🔍 Stock Search & Analysis** — Search any stock by name or ticker (NSE & US markets)
- **📊 Interactive Price Charts** — 5-year historical data with OHLCV tooltips and period selection
- **📈 Technical Indicators** — RSI gauge, MACD chart, SMA/EMA, Bollinger Bands
- **🧠 ML Predictions** — 3 models trained on-demand:
  - Linear Regression (baseline)
  - Random Forest (ensemble)
  - LSTM Neural Network (deep learning)
- **🎯 Smart Recommendations** — Buy/Hold/Sell signals with confidence scores
- **📉 30-Day Forecast** — Multi-model price projection chart
- **🌙 Dark Theme** — Premium glassmorphism UI with smooth animations

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Tailwind CSS 4, Chart.js, Vite |
| **Backend** | Flask (Python), REST API |
| **ML Models** | Scikit-Learn, TensorFlow/Keras |
| **Data** | Pandas, NumPy, yfinance |
| **Database** | MongoDB (optional caching) |
| **Visualization** | Chart.js + react-chartjs-2 |

---

## 📂 Project Structure

```
stock-price-predictor/
├── backend/
│   ├── app/
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── models/          # ML model definitions
│   │   └── utils/           # Helpers
│   ├── trained_models/      # Saved models & scalers
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API client
│   │   └── utils/           # Formatters
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB (optional — app works without it)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start the API server
python run.py
```

The API will be running at `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The dashboard will be available at `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/stocks/search?q=` | Search stocks |
| `GET` | `/api/stocks/popular` | Get popular stocks list |
| `GET` | `/api/stocks/<ticker>/info` | Company information |
| `GET` | `/api/stocks/<ticker>/history` | Historical OHLCV data |
| `GET` | `/api/stocks/<ticker>/indicators` | Technical indicators |
| `POST` | `/api/predict/<ticker>` | Run ML prediction pipeline |
| `GET` | `/api/predict/<ticker>/recommendation` | Buy/Hold/Sell signal |

---

## 🧠 ML Workflow

1. **Data Collection** — Fetch 5 years of historical data via yfinance
2. **Feature Engineering** — Close, Volume, MA20, MA50, RSI, MACD, Volatility
3. **Preprocessing** — MinMaxScaler normalization, 80/20 train/test split
4. **Model Training**:
   - Linear Regression (sklearn)
   - Random Forest with 100 estimators (sklearn)
   - LSTM with 128→64 units, Dropout 0.2, 60-day lookback (Keras)
5. **Evaluation** — RMSE and MAE metrics per model
6. **Forecasting** — 30-day future price predictions
7. **Recommendation** — Aggregated Buy/Hold/Sell based on RSI, MACD, and forecast trend

---

## 📊 Supported Stocks

### Indian (NSE)
Reliance, TCS, Infosys, HDFC Bank, ICICI Bank, HUL, SBI, Bharti Airtel, ITC, Wipro

### US Markets
Apple, Google, Microsoft, Amazon, Tesla

*(Any valid Yahoo Finance ticker can be searched)*

---

## ⚠️ Disclaimer

This application is for **educational purposes only**. The predictions and recommendations are based on historical data patterns and ML models. They should **not be used as financial advice**. Always consult a qualified financial advisor before making investment decisions.

---

## 📄 License

This project is open source under the MIT License.
