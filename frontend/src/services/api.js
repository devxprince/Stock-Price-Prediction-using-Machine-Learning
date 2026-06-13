import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 min timeout for ML predictions
  headers: {
    'Content-Type': 'application/json',
  },
});

// Stock APIs
export const searchStocks = (query) =>
  api.get(`/stocks/search?q=${encodeURIComponent(query)}`);

export const getStockInfo = (ticker) =>
  api.get(`/stocks/${encodeURIComponent(ticker)}/info`);

export const getStockHistory = (ticker, period = '5y') =>
  api.get(`/stocks/${encodeURIComponent(ticker)}/history?period=${period}`);

export const getIndicators = (ticker) =>
  api.get(`/stocks/${encodeURIComponent(ticker)}/indicators`);

export const getPopularStocks = () =>
  api.get('/stocks/popular');

// Prediction APIs
export const getPrediction = (ticker) =>
  api.post(`/predict/${encodeURIComponent(ticker)}`);

export const getRecommendation = (ticker) =>
  api.get(`/predict/${encodeURIComponent(ticker)}/recommendation`);

// Health check
export const checkHealth = () =>
  api.get('/health');

export default api;
