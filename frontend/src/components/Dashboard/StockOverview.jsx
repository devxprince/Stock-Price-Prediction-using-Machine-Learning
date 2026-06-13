import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { formatCurrency, formatCompact, formatPercent, formatVolume, getChangeColor } from '../../utils/formatters';

export default function StockOverview({ stockInfo, loading }) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-slide-in">
        <div className="shimmer h-8 w-48 mb-4"></div>
        <div className="shimmer h-12 w-32 mb-4"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="shimmer h-16 w-full"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stockInfo) return null;

  const priceChange = stockInfo.currentPrice - stockInfo.previousClose;
  const priceChangePct = stockInfo.previousClose
    ? (priceChange / stockInfo.previousClose) * 100
    : 0;
  const isPositive = priceChange >= 0;

  const metrics = [
    { label: 'Day High', value: formatCurrency(stockInfo.dayHigh) },
    { label: 'Day Low', value: formatCurrency(stockInfo.dayLow) },
    { label: '52W High', value: formatCurrency(stockInfo.fiftyTwoWeekHigh) },
    { label: '52W Low', value: formatCurrency(stockInfo.fiftyTwoWeekLow) },
    { label: 'Volume', value: formatVolume(stockInfo.volume) },
    { label: 'Avg Volume', value: formatVolume(stockInfo.avgVolume) },
    { label: 'Market Cap', value: formatCompact(stockInfo.marketCap) },
    { label: 'P/E Ratio', value: stockInfo.pe ? stockInfo.pe.toFixed(2) : 'N/A' },
  ];

  return (
    <div className="glass-card p-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[var(--color-navy-200)]">{stockInfo.name}</h2>
            <span className="badge badge-green">{stockInfo.sector}</span>
          </div>
          <p className="text-sm text-[var(--color-navy-500)] mt-1">{stockInfo.ticker} · {stockInfo.industry}</p>
        </div>
      </div>

      {/* Price */}
      <div className="flex items-end gap-4 mb-6">
        <span className="metric-value text-white">
          {formatCurrency(stockInfo.currentPrice)}
        </span>
        <div className="flex items-center gap-1 mb-1" style={{ color: getChangeColor(priceChange) }}>
          {isPositive ? <FiTrendingUp size={20} /> : <FiTrendingDown size={20} />}
          <span className="font-semibold text-lg">
            {formatCurrency(Math.abs(priceChange))}
          </span>
          <span className="text-sm">
            ({formatPercent(priceChangePct)})
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl bg-[rgba(15,23,42,0.5)] p-3 border border-[rgba(71,85,105,0.2)]">
            <p className="text-xs text-[var(--color-navy-500)] mb-1">{m.label}</p>
            <p className="font-semibold text-sm text-[var(--color-navy-300)]">{m.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
