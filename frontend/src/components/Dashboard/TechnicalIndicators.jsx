import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { FiActivity, FiTrendingUp, FiBarChart2 } from 'react-icons/fi';

export default function TechnicalIndicators({ indicators, loading }) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-slide-in">
        <div className="shimmer h-6 w-48 mb-4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <div key={i} className="shimmer h-40"></div>)}
        </div>
      </div>
    );
  }

  if (!indicators) return null;

  const { rsi, macd, bollinger } = indicators;

  // RSI Gauge
  const rsiValue = rsi?.current || 50;
  const rsiColor = rsiValue < 30 ? '#0ab644' : rsiValue > 70 ? '#f82e2e' : '#fd9e4a';
  const rsiSignal = rsi?.signal || 'neutral';
  const rsiRotation = (rsiValue / 100) * 180 - 90;

  // MACD Signal
  const macdSignal = macd?.current_signal || 'neutral';
  const macdColor = macdSignal.includes('bullish') ? '#0ab644' : macdSignal.includes('bearish') ? '#f82e2e' : '#fd9e4a';

  // MACD Chart Data
  const macdChartData = useMemo(() => {
    if (!macd?.macd?.length) return null;
    const sliceLen = Math.min(60, macd.macd.length);
    const macdSlice = macd.macd.slice(-sliceLen);
    const signalSlice = macd.signal_line.slice(-sliceLen);
    const histSlice = macd.histogram.slice(-sliceLen);

    return {
      labels: macdSlice.map(d => d.date),
      datasets: [
        {
          label: 'MACD',
          data: macdSlice.map(d => d.value),
          borderColor: '#1774ff',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
        },
        {
          label: 'Signal',
          data: signalSlice.map(d => d.value),
          borderColor: '#fd9e4a',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
          borderDash: [5, 3],
        },
      ],
    };
  }, [macd]);

  const miniChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: { display: false },
      y: { display: false },
    },
    elements: { point: { radius: 0 } },
  };

  return (
    <div className="glass-card p-6 animate-slide-in">
      <h3 className="text-lg font-bold text-[var(--color-navy-200)] mb-4 flex items-center gap-2">
        <FiActivity className="text-[#1774ff]" />
        Technical Indicators
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* RSI Gauge */}
        <div className="rounded-xl bg-[rgba(15,23,42,0.5)] p-5 border border-[rgba(71,85,105,0.2)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-[var(--color-navy-400)]">RSI (14)</span>
            <span className={`badge ${rsiSignal === 'oversold' ? 'badge-green' : rsiSignal === 'overbought' ? 'badge-red' : 'badge-amber'}`}>
              {rsiSignal.toUpperCase()}
            </span>
          </div>

          {/* Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-16 overflow-hidden">
              <svg viewBox="0 0 120 60" className="w-full h-full">
                <path d="M10,55 A50,50 0 0,1 110,55" fill="none" stroke="rgba(71,85,105,0.3)" strokeWidth="8" strokeLinecap="round" />
                <path d="M10,55 A50,50 0 0,1 110,55" fill="none" stroke={rsiColor}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${(rsiValue / 100) * 157} 157`}
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
                <text x="60" y="52" textAnchor="middle" fill={rsiColor} fontSize="18" fontWeight="800" fontFamily="Poppins">
                  {rsiValue.toFixed(1)}
                </text>
              </svg>
            </div>
            <div className="flex justify-between w-full text-xs text-[var(--color-navy-500)] mt-1 px-2">
              <span>Oversold (30)</span>
              <span>Overbought (70)</span>
            </div>
          </div>
        </div>

        {/* MACD */}
        <div className="rounded-xl bg-[rgba(15,23,42,0.5)] p-5 border border-[rgba(71,85,105,0.2)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-[var(--color-navy-400)]">MACD</span>
            <span className={`badge ${macdSignal.includes('bullish') ? 'badge-green' : 'badge-red'}`}>
              {macdSignal.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          <div style={{ height: '100px' }}>
            {macdChartData ? (
              <Line data={macdChartData} options={miniChartOptions} />
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-[var(--color-navy-500)]">No data</div>
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-[var(--color-navy-500)]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1774ff]"></span> MACD</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#fd9e4a]"></span> Signal</span>
          </div>
        </div>

        {/* Moving Averages */}
        <div className="rounded-xl bg-[rgba(15,23,42,0.5)] p-5 border border-[rgba(71,85,105,0.2)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-[var(--color-navy-400)]">Moving Averages</span>
            <FiBarChart2 className="text-[var(--color-navy-500)]" />
          </div>
          <div className="space-y-3">
            {['sma_20', 'sma_50', 'sma_200'].map((key) => {
              const smaData = indicators.sma?.[key];
              const lastVal = smaData?.[smaData.length - 1]?.value;
              const label = key.replace('sma_', 'SMA ');
              return (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-xs text-[var(--color-navy-500)]">{label}</span>
                  <span className="text-sm font-semibold text-[var(--color-navy-300)]">
                    {lastVal ? `₹${lastVal.toLocaleString()}` : 'N/A'}
                  </span>
                </div>
              );
            })}
            <hr className="border-[rgba(71,85,105,0.2)]" />
            {['ema_12', 'ema_26'].map((key) => {
              const emaData = indicators.ema?.[key];
              const lastVal = emaData?.[emaData.length - 1]?.value;
              const label = key.replace('ema_', 'EMA ');
              return (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-xs text-[var(--color-navy-500)]">{label}</span>
                  <span className="text-sm font-semibold text-[var(--color-navy-300)]">
                    {lastVal ? `₹${lastVal.toLocaleString()}` : 'N/A'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
