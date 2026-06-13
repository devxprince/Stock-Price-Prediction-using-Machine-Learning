import { useState, useEffect } from 'react';
import { FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getPopularStocks } from '../../services/api';

export default function Sidebar({ onSelectStock, selectedTicker }) {
  const [stocks, setStocks] = useState([]);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    async function fetchStocks() {
      try {
        const res = await getPopularStocks();
        setStocks(res.data.stocks || []);
      } catch (err) {
        // Fallback list
        setStocks([
          { ticker: 'RELIANCE.NS', name: 'Reliance Industries', sector: 'Energy' },
          { ticker: 'TCS.NS', name: 'TCS', sector: 'IT' },
          { ticker: 'INFY.NS', name: 'Infosys', sector: 'IT' },
          { ticker: 'HDFCBANK.NS', name: 'HDFC Bank', sector: 'Banking' },
          { ticker: 'ICICIBANK.NS', name: 'ICICI Bank', sector: 'Banking' },
          { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Technology' },
          { ticker: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology' },
          { ticker: 'MSFT', name: 'Microsoft', sector: 'Technology' },
          { ticker: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive' },
        ]);
      }
    }
    fetchStocks();
  }, []);

  const sectorColors = {
    Energy: '#f59e0b',
    IT: '#06b6d4',
    Banking: '#10b981',
    FMCG: '#8b5cf6',
    Telecom: '#ec4899',
    Technology: '#3b82f6',
    'E-Commerce': '#f97316',
    Automotive: '#ef4444',
  };

  return (
    <aside
      className="h-full border-r border-[rgba(71,85,105,0.2)] bg-[rgba(15,23,42,0.6)] transition-all duration-300 flex flex-col"
      style={{ width: collapsed ? '60px' : '260px', minWidth: collapsed ? '60px' : '260px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[rgba(71,85,105,0.2)]">
        {!collapsed && (
          <span className="text-sm font-semibold text-[var(--color-navy-400)] flex items-center gap-2">
            <FiStar className="text-[#f59e0b]" size={14} />
            Watchlist
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-[var(--color-navy-500)] hover:text-[var(--color-navy-300)] transition-colors p-1"
        >
          {collapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
        </button>
      </div>

      {/* Stock List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {stocks.map((stock) => {
          const isSelected = stock.ticker === selectedTicker;
          const dotColor = sectorColors[stock.sector] || '#64748b';

          return (
            <button
              key={stock.ticker}
              onClick={() => onSelectStock(stock.ticker)}
              className={`w-full text-left rounded-xl p-3 transition-all duration-200 border ${
                isSelected
                  ? 'bg-[rgba(23,116,255,0.1)] border-[rgba(23,116,255,0.3)]'
                  : 'border-transparent hover:bg-[rgba(51,65,85,0.3)] hover:border-[rgba(71,85,105,0.2)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                {!collapsed && (
                  <div className="overflow-hidden">
                    <p className={`text-sm font-semibold truncate ${isSelected ? 'text-[#6db8fd]' : 'text-[var(--color-navy-300)]'}`}>
                      {stock.ticker.replace('.NS', '')}
                    </p>
                    <p className="text-[10px] text-[var(--color-navy-500)] truncate">{stock.name}</p>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
