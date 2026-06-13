import { useState, useCallback } from 'react';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import StockOverview from './components/Dashboard/StockOverview';
import PriceChart from './components/Dashboard/PriceChart';
import TechnicalIndicators from './components/Dashboard/TechnicalIndicators';
import PredictionPanel from './components/Dashboard/PredictionPanel';
import RecommendationBadge from './components/Dashboard/RecommendationBadge';
import { getStockInfo, getStockHistory, getIndicators, getPrediction } from './services/api';
import { FiActivity, FiTrendingUp, FiBarChart2, FiCpu } from 'react-icons/fi';

export default function App() {
  const [selectedTicker, setSelectedTicker] = useState(null);
  const [stockInfo, setStockInfo] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [indicatorData, setIndicatorData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [period, setPeriod] = useState('1y');
  
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingIndicators, setLoadingIndicators] = useState(false);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [error, setError] = useState(null);

  const handleSelectStock = useCallback(async (ticker) => {
    setSelectedTicker(ticker);
    setError(null);
    setPredictionData(null);

    // Fetch info
    setLoadingInfo(true);
    try {
      const res = await getStockInfo(ticker);
      setStockInfo(res.data);
    } catch (err) {
      setError(`Failed to load info for ${ticker}`);
      console.error(err);
    } finally {
      setLoadingInfo(false);
    }

    // Fetch history
    setLoadingHistory(true);
    try {
      const res = await getStockHistory(ticker, period);
      setHistoryData(res.data.data || []);
    } catch (err) {
      console.error('History error:', err);
    } finally {
      setLoadingHistory(false);
    }

    // Fetch indicators
    setLoadingIndicators(true);
    try {
      const res = await getIndicators(ticker);
      setIndicatorData(res.data.indicators || null);
    } catch (err) {
      console.error('Indicator error:', err);
    } finally {
      setLoadingIndicators(false);
    }
  }, [period]);

  const handlePeriodChange = useCallback(async (newPeriod) => {
    setPeriod(newPeriod);
    if (!selectedTicker) return;

    setLoadingHistory(true);
    try {
      const res = await getStockHistory(selectedTicker, newPeriod);
      setHistoryData(res.data.data || []);
    } catch (err) {
      console.error('History error:', err);
    } finally {
      setLoadingHistory(false);
    }
  }, [selectedTicker]);

  const handleRunPrediction = useCallback(async () => {
    if (!selectedTicker) return;

    setLoadingPrediction(true);
    try {
      const res = await getPrediction(selectedTicker);
      setPredictionData(res.data);
    } catch (err) {
      console.error('Prediction error:', err);
      setError(`Prediction failed for ${selectedTicker}: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoadingPrediction(false);
    }
  }, [selectedTicker]);

  return (
    <div className="h-screen flex flex-col bg-[var(--color-navy-950)]">
      {/* Navbar */}
      <Navbar onSelectStock={handleSelectStock} />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar onSelectStock={handleSelectStock} selectedTicker={selectedTicker} />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Error */}
          {error && (
            <div className="glass-card p-4 border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.05)]">
              <p className="text-sm text-[#f87171]">⚠️ {error}</p>
            </div>
          )}

          {/* Welcome screen */}
          {!selectedTicker && (
            <div className="flex flex-col items-center justify-center h-full text-center animate-slide-in">
              <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-8 shadow-2xl" style={{ background: 'linear-gradient(90.15deg, #6db8fd 0.17%, #1774ff 104.9%)' }}>
                <FiActivity className="text-white" size={48} />
              </div>
              <h2 className="text-4xl font-black gradient-text mb-4">
                Welcome to StockSense AI
              </h2>
              <p className="text-[var(--color-navy-400)] max-w-lg text-lg mb-10">
                Search for a stock or select from the watchlist to get started with AI-powered price predictions and technical analysis.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl w-full">
                {[
                  { icon: FiTrendingUp, title: 'Price Analysis', desc: 'Interactive charts with 5 years of historical data and OHLCV details' },
                  { icon: FiBarChart2, title: 'Technical Indicators', desc: 'RSI, MACD, Bollinger Bands, SMA and EMA calculations' },
                  { icon: FiCpu, title: 'ML Predictions', desc: 'Linear Regression, Random Forest & LSTM neural networks' },
                ].map((feature, i) => (
                  <div key={i} className="glass-card p-6 text-center" style={{ animationDelay: `${i * 100}ms` }}>
                    <feature.icon size={28} className="text-[#1774ff] mx-auto mb-3" />
                    <h3 className="font-bold text-[var(--color-navy-200)] text-sm mb-2">{feature.title}</h3>
                    <p className="text-xs text-[var(--color-navy-500)]">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dashboard content */}
          {selectedTicker && (
            <>
              <StockOverview stockInfo={stockInfo} loading={loadingInfo} />
              
              <PriceChart
                historyData={historyData}
                loading={loadingHistory}
                onPeriodChange={handlePeriodChange}
                currentPeriod={period}
              />

              <TechnicalIndicators indicators={indicatorData} loading={loadingIndicators} />

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <PredictionPanel
                    predictionData={predictionData}
                    loading={loadingPrediction}
                    onRunPrediction={handleRunPrediction}
                  />
                </div>
                <div>
                  <RecommendationBadge
                    recommendation={predictionData?.recommendation}
                    loading={loadingPrediction}
                  />
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
