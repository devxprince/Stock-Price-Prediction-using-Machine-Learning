import { FiArrowUp, FiArrowDown, FiMinus } from 'react-icons/fi';

export default function RecommendationBadge({ recommendation, loading }) {
  if (loading) {
    return (
      <div className="glass-card p-6 animate-slide-in">
        <div className="shimmer h-6 w-36 mb-4"></div>
        <div className="shimmer h-24 w-full"></div>
      </div>
    );
  }

  if (!recommendation) return null;

  const { action, confidence, signals } = recommendation;

  const config = {
    BUY: {
      color: '#0ab644',
      bg: 'rgba(10, 182, 68, 0.1)',
      border: 'rgba(10, 182, 68, 0.3)',
      glow: 'glow-green',
      icon: FiArrowUp,
      emoji: '🟢',
    },
    SELL: {
      color: '#f82e2e',
      bg: 'rgba(248, 46, 46, 0.1)',
      border: 'rgba(248, 46, 46, 0.3)',
      glow: 'glow-red',
      icon: FiArrowDown,
      emoji: '🔴',
    },
    HOLD: {
      color: '#fd9e4a',
      bg: 'rgba(253, 158, 74, 0.1)',
      border: 'rgba(253, 158, 74, 0.3)',
      glow: 'glow-amber',
      icon: FiMinus,
      emoji: '🟡',
    },
  };

  const c = config[action] || config.HOLD;
  const Icon = c.icon;

  return (
    <div className="glass-card p-6 animate-slide-in">
      <h3 className="text-lg font-bold text-[var(--color-navy-200)] mb-4">Recommendation</h3>
      
      {/* Main Badge */}
      <div
        className={`rounded-2xl p-6 text-center mb-4 animate-pulse-glow ${c.glow}`}
        style={{
          background: c.bg,
          border: `2px solid ${c.border}`,
        }}
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="text-3xl">{c.emoji}</span>
          <span className="text-4xl font-black" style={{ color: c.color }}>
            {action}
          </span>
          <Icon size={32} style={{ color: c.color }} />
        </div>
        <div className="mt-2">
          <span className="text-sm text-[var(--color-navy-400)]">Confidence: </span>
          <span className="text-lg font-bold" style={{ color: c.color }}>{confidence}%</span>
        </div>
        {/* Confidence bar */}
        <div className="mt-3 w-full h-2 rounded-full bg-[rgba(15,23,42,0.5)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${confidence}%`,
              background: `linear-gradient(90deg, ${c.color}, ${c.color}88)`,
            }}
          />
        </div>
      </div>

      {/* Signal Reasons */}
      {signals && signals.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--color-navy-500)] uppercase tracking-wider">Analysis Signals</p>
          {signals.map((signal, i) => {
            const signalConfig = {
              buy: { color: '#0ab644', badge: 'badge-green' },
              sell: { color: '#f82e2e', badge: 'badge-red' },
              hold: { color: '#fd9e4a', badge: 'badge-amber' },
            };
            const sc = signalConfig[signal.type] || signalConfig.hold;

            return (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(15,23,42,0.4)] border border-[rgba(71,85,105,0.15)]"
              >
                <span className={`badge ${sc.badge} text-xs flex-shrink-0`}>
                  {signal.type.toUpperCase()}
                </span>
                <span className="text-xs text-[var(--color-navy-400)]">{signal.reason}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-[10px] text-[var(--color-navy-600)] mt-4 text-center italic">
        ⚠️ This is not financial advice. Predictions are based on historical patterns and ML models.
      </p>
    </div>
  );
}
