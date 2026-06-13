import { useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { searchStocks } from '../../services/api';

export default function StockSearch({ onSelectStock }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  let debounceTimer = null;

  const handleSearch = (value) => {
    setQuery(value);
    if (debounceTimer) clearTimeout(debounceTimer);

    if (value.length < 1) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceTimer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchStocks(value);
        setResults(res.data.results || []);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleSelect = (stock) => {
    onSelectStock(stock.ticker);
    setQuery(stock.name);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-navy-500)]" size={18} />
        <input
          id="stock-search-input"
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search stocks... (e.g., Reliance, TCS, AAPL)"
          className="input-glass pl-11 pr-10"
          onFocus={() => results.length > 0 && setIsOpen(true)}
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-navy-500)] hover:text-[var(--color-navy-300)] transition-colors"
          >
            <FiX size={16} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-2 w-full rounded-xl overflow-hidden border border-[rgba(71,85,105,0.3)] bg-[var(--color-navy-900)] shadow-2xl" style={{ backdropFilter: 'blur(20px)' }}>
          {loading ? (
            <div className="p-4 text-center text-sm text-[var(--color-navy-500)]">
              Searching...
            </div>
          ) : results.length > 0 ? (
            <ul>
              {results.map((stock, i) => (
                <li
                  key={stock.ticker}
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[rgba(16,185,129,0.08)] transition-colors border-b border-[rgba(71,85,105,0.2)] last:border-0"
                  onClick={() => handleSelect(stock)}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div>
                    <span className="font-semibold text-[var(--color-navy-200)]">{stock.ticker}</span>
                    <span className="ml-2 text-sm text-[var(--color-navy-400)]">{stock.name}</span>
                  </div>
                  <span className="badge badge-green text-xs">{stock.sector}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-[var(--color-navy-500)]">
              No stocks found for &quot;{query}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
