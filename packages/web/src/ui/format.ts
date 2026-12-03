const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Month 0 is January of year 1. */
export function formatDate(month: number): string {
  return `${MONTHS[month % 12]} Y${Math.floor(month / 12) + 1}`;
}

export function formatMoney(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(Math.round(value));
  if (abs >= 10_000) return `${sign}$${(abs / 1000).toFixed(1)}k`;
  return `${sign}$${abs.toLocaleString('en-US')}`;
}

export function formatSigned(value: number): string {
  return `${value >= 0 ? '+' : ''}${formatMoney(value)}`;
}

export const formatPercent = (value: number, digits = 0): string => `${(value * 100).toFixed(digits)}%`;
