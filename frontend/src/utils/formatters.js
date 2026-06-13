/**
 * Format a number as currency.
 */
export function formatCurrency(value, currency = '₹') {
  if (value === null || value === undefined || isNaN(value)) return 'N/A';
  return `${currency}${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format large numbers with K/M/B/T suffix.
 */
export function formatCompact(value) {
  if (value === null || value === undefined || value === 0) return 'N/A';
  const absVal = Math.abs(value);
  if (absVal >= 1e12) return `₹${(value / 1e12).toFixed(2)}T`;
  if (absVal >= 1e9) return `₹${(value / 1e9).toFixed(2)}B`;
  if (absVal >= 1e6) return `₹${(value / 1e6).toFixed(2)}M`;
  if (absVal >= 1e3) return `₹${(value / 1e3).toFixed(2)}K`;
  return `₹${value.toFixed(2)}`;
}

/**
 * Format percentage change.
 */
export function formatPercent(value) {
  if (value === null || value === undefined || isNaN(value)) return 'N/A';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Format volume.
 */
export function formatVolume(value) {
  if (!value) return 'N/A';
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return value.toString();
}

/**
 * Format a date string.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Get color class based on value (positive/negative).
 */
export function getChangeColor(value) {
  if (value > 0) return '#0ab644'; // stock green
  if (value < 0) return '#f82e2e'; // theme red
  return '#94a3b8'; // neutral
}
