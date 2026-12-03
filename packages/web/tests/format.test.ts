import { describe, expect, it } from 'vitest';
import { formatDate, formatMoney, formatPercent, formatSigned } from '../src/ui/format';

describe('format', () => {
  it('formats dates from month numbers', () => {
    expect(formatDate(0)).toBe('Jan Y1');
    expect(formatDate(13)).toBe('Feb Y2');
  });

  it('formats money compactly', () => {
    expect(formatMoney(1234.4)).toBe('$1,234');
    expect(formatMoney(25_400)).toBe('$25.4k');
    expect(formatMoney(-50)).toBe('-$50');
    expect(formatSigned(12)).toBe('+$12');
  });

  it('formats percentages', () => {
    expect(formatPercent(0.07)).toBe('7%');
  });
});
