import { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { FiCpu, FiZap, FiLoader } from 'react-icons/fi';

const MODEL_TABS = [
  { key: 'linear_regression', label: 'Linear Regression', icon: '📈' },
  { key: 'random_forest', label: 'Random Forest', icon: '🌲' },
  { key: 'lstm', label: 'LSTM', icon: '🧠' },
];

export default function PredictionPanel({ predictionData, loading, onRunPrediction }) {
  const [activeModel, setActiveModel] = useState('linear_regression');

  const modelData = predictionData?.models?.[activeModel];
  const forecast = predictionData?.forecast;

  // Predicted vs Actual chart
  const comparisonChart = useMemo(() => {
    if (!modelData?.predictions?.length) return null;

    const sliceLen = Math.min(100, modelData.predictions.length);
    const preds = modelData.predictions.slice(-sliceLen);

    return {
      labels: preds.map(p => p.date),
      datasets: [
        {
          label: 'Actual Price',
          data: preds.map(p => p.actual),
          borderColor: '#1774ff',
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
        },
        {
          label: 'Predicted Price',
          data: preds.map(p => p.predicted),
          borderColor: '#fd9e4a',
          borderWidth: 2,
          borderDash: [6, 3],
          pointRadius: 0,
          tension: 0.4,
        },
      ],
    };
  }, [modelData]);

  // Forecast chart
  const forecastChart = useMemo(() => {
    if (!forecast?.length) return null;

    return {
      labels: forecast.map(f => f.date),
      datasets: [
        {
          label: 'Linear Regression',
          data: forecast.map(f => f.linear_regression),
          borderColor: '#0ab644',
          borderWidth: 2,
          pointRadius: 2,
          pointBackgroundColor: '#0ab644',
          tension: 0.4,
        },
        {
          label: 'Random Forest',
          data: forecast.map(f => f.random_forest),
          borderColor: '#fd9e4a',
          borderWidth: 2,
          pointRadius: 2,
          pointBackgroundColor: '#fd9e4a',
          tension: 0.4,
        },
        {
          label: 'LSTM',
          data: forecast.map(f => f.lstm),
          borderColor: '#8b5cf6',
          borderWidth: 2,
          pointRadius: 2,
          pointBackgroundColor: '#8b5cf6',
          tension: 0.4,
        },
        {
          label: 'Ensemble',
          data: forecast.map(f => f.ensemble),
          borderColor: '#1774ff',
          borderWidth: 3,
          pointRadius: 0,
          tension: 0.4,
          borderDash: [0],
        },
      ],
    };
  }, [forecast]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { size: 11, family: 'Poppins' },
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(71, 85, 105, 0.3)',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(51, 65, 85, 0.2)' },
        ticks: { color: '#64748b', maxTicksLimit: 8, font: { size: 10, family: 'Poppins' } },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(51, 65, 85, 0.2)' },
        ticks: {
          color: '#64748b',
          font: { size: 10, family: 'Poppins' },
          callback: (v) => `₹${v.toLocaleString()}`,
        },
        border: { display: false },
      },
    },
  };

  return (
    <div className="glass-card p-6 animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[var(--color-navy-200)] flex items-center gap-2">
          <FiCpu className="text-[#1774ff]" />
          ML Predictions
        </h3>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={onRunPrediction}
          disabled={loading}
          id="run-prediction-btn"
        >
          {loading ? (
            <>
              <FiLoader className="animate-spin" size={16} />
              Training Models...
            </>
          ) : (
            <>
              <FiZap size={16} />
              Run Prediction
            </>
          )}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-full border-4 border-[rgba(23,116,255,0.2)] border-t-[#1774ff] animate-spin mb-4"></div>
          <p className="text-[var(--color-navy-400)] text-sm">Training ML models... This may take a minute.</p>
          <p className="text-[var(--color-navy-500)] text-xs mt-1">Linear Regression → Random Forest → LSTM</p>
        </div>
      )}

      {/* No Data */}
      {!loading && !predictionData && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FiCpu size={48} className="text-[var(--color-navy-700)] mb-4" />
          <p className="text-[var(--color-navy-400)] text-sm">Click &quot;Run Prediction&quot; to train models and generate forecasts</p>
          <p className="text-[var(--color-navy-500)] text-xs mt-1">Uses Linear Regression, Random Forest & LSTM</p>
        </div>
      )}

      {/* Results */}
      {!loading && predictionData && (
        <>
          {/* Model Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {MODEL_TABS.map((tab) => (
              <button
                key={tab.key}
                className={`tab-button whitespace-nowrap ${activeModel === tab.key ? 'active' : ''}`}
                onClick={() => setActiveModel(tab.key)}
              >
                <span className="mr-1">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {/* Metrics */}
          {modelData && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="rounded-xl bg-[rgba(15,23,42,0.5)] p-4 border border-[rgba(71,85,105,0.2)] text-center">
                <p className="text-xs text-[var(--color-navy-500)] mb-1">RMSE</p>
                <p className="text-xl font-bold text-[#fd9e4a]">
                  {modelData.rmse != null ? `₹${modelData.rmse.toLocaleString()}` : 'N/A'}
                </p>
              </div>
              <div className="rounded-xl bg-[rgba(15,23,42,0.5)] p-4 border border-[rgba(71,85,105,0.2)] text-center">
                <p className="text-xs text-[var(--color-navy-500)] mb-1">MAE</p>
                <p className="text-xl font-bold text-[#1774ff]">
                  {modelData.mae != null ? `₹${modelData.mae.toLocaleString()}` : 'N/A'}
                </p>
              </div>
            </div>
          )}

          {/* Predicted vs Actual Chart */}
          {comparisonChart && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-[var(--color-navy-400)] mb-3">
                Predicted vs Actual ({MODEL_TABS.find(t => t.key === activeModel)?.label})
              </h4>
              <div style={{ height: '250px' }}>
                <Line data={comparisonChart} options={chartOptions} />
              </div>
            </div>
          )}

          {/* Forecast Chart */}
          {forecastChart && (
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-navy-400)] mb-3">
                30-Day Forecast (All Models)
              </h4>
              <div style={{ height: '280px' }}>
                <Line data={forecastChart} options={chartOptions} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
