import { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const PERIOD_OPTIONS = [
  { label: '1M', value: '1mo' },
  { label: '3M', value: '3mo' },
  { label: '6M', value: '6mo' },
  { label: '1Y', value: '1y' },
  { label: '5Y', value: '5y' },
];

export default function PriceChart({ historyData, loading, onPeriodChange, currentPeriod }) {
  const [showVolume, setShowVolume] = useState(false);

  const chartData = useMemo(() => {
    if (!historyData || historyData.length === 0) return null;

    const labels = historyData.map((d) => d.date);
    const closePrices = historyData.map((d) => d.close);

    return {
      labels,
      datasets: [
        {
          label: 'Close Price',
          data: closePrices,
          borderColor: '#1774ff',
          backgroundColor: (ctx) => {
            const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
            gradient.addColorStop(0, 'rgba(23, 116, 255, 0.25)');
            gradient.addColorStop(1, 'rgba(23, 116, 255, 0.0)');
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#1774ff',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
          borderWidth: 2,
        },
      ],
    };
  }, [historyData]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(71, 85, 105, 0.3)',
        borderWidth: 1,
        cornerRadius: 12,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (items) => {
            const idx = items[0].dataIndex;
            const d = historyData[idx];
            return d ? d.date : '';
          },
          label: (item) => {
            const idx = item.dataIndex;
            const d = historyData[idx];
            if (!d) return '';
            return [
              `Close: ₹${d.close.toFixed(2)}`,
              `Open: ₹${d.open.toFixed(2)}`,
              `High: ₹${d.high.toFixed(2)}`,
              `Low: ₹${d.low.toFixed(2)}`,
              `Vol: ${(d.volume / 1e6).toFixed(2)}M`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(51, 65, 85, 0.2)', drawBorder: false },
        ticks: {
          color: '#64748b',
          maxRotation: 0,
          maxTicksLimit: 8,
          font: { size: 11, family: 'Poppins' },
        },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(51, 65, 85, 0.2)', drawBorder: false },
        ticks: {
          color: '#64748b',
          font: { size: 11, family: 'Poppins' },
          callback: (value) => `₹${value.toLocaleString()}`,
        },
        border: { display: false },
      },
    },
  }), [historyData]);

  if (loading) {
    return (
      <div className="glass-card p-6 animate-slide-in">
        <div className="shimmer h-6 w-40 mb-4"></div>
        <div className="shimmer h-[300px] w-full"></div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-slide-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-[var(--color-navy-200)]">Price History</h3>
        <div className="flex gap-1">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              className={`tab-button text-xs ${currentPeriod === opt.value ? 'active' : ''}`}
              onClick={() => onPeriodChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container" style={{ height: '350px' }}>
        {chartData ? (
          <Line data={chartData} options={chartOptions} />
        ) : (
          <div className="flex items-center justify-center h-full text-[var(--color-navy-500)]">
            No chart data available
          </div>
        )}
      </div>
    </div>
  );
}
