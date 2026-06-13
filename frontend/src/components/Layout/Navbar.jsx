import { FiActivity } from 'react-icons/fi';
import StockSearch from '../Dashboard/StockSearch';

export default function Navbar({ onSelectStock }) {
  const now = new Date();
  const timeStr = now.toLocaleString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <nav className="w-full border-b border-[rgba(71,85,105,0.2)] bg-[rgba(15,23,42,0.8)] backdrop-blur-xl px-6 py-3 flex items-center justify-between gap-4 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(90.15deg, #6db8fd 0.17%, #1774ff 104.9%)' }}>
          <FiActivity className="text-white" size={18} />
        </div>
        <div>
          <h1 className="text-lg font-black gradient-text leading-tight">StockSense AI</h1>
          <p className="text-[10px] text-[var(--color-navy-500)] leading-tight">Smart Stock Prediction</p>
        </div>
      </div>

      {/* Search */}
      <StockSearch onSelectStock={onSelectStock} />

      {/* Date */}
      <div className="hidden md:block text-right flex-shrink-0">
        <p className="text-xs text-[var(--color-navy-500)]">{timeStr}</p>
      </div>
    </nav>
  );
}
