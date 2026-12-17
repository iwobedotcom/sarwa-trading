import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatSignedCurrency,
  generatePagination,
  parseMarket,
  parsePage,
  parseChartType,
  parseRange,
  formatRelativeTime,
} from '@/app/lib/utils';

describe('parseRange', () => {
  it('accepts known ranges in any case', () => {
    expect(parseRange('1W')).toBe('1W');
    expect(parseRange('1y')).toBe('1Y');
    expect(parseRange('all')).toBe('ALL');
  });

  it('falls back to 1D for missing or unexpected values', () => {
    expect(parseRange(undefined)).toBe('1D');
    expect(parseRange('5Y')).toBe('1D');
    expect(parseRange(['1M', '1W'])).toBe('1M');
  });
});

describe('parseChartType', () => {
  it('accepts line and candle, defaulting to line', () => {
    expect(parseChartType('candle')).toBe('candle');
    expect(parseChartType('CANDLE')).toBe('candle');
    expect(parseChartType('bars')).toBe('line');
    expect(parseChartType(undefined)).toBe('line');
  });
});

describe('formatCurrency', () => {
  it('formats each market’s currency the way traders expect', () => {
    expect(formatCurrency(231.4)).toBe('$231.40');
    // Intl uses a non-breaking space, so a code never wraps away from its amount.
    expect(formatCurrency(14.5, { currency: 'AED' })).toBe('AED\u00a014.50');
    expect(formatCurrency(27.45, { currency: 'SAR' })).toBe('SAR\u00a027.45');
    expect(formatCurrency(1291.5, { currency: 'INR' })).toBe('₹1,291.50');
    expect(formatCurrency(2801.55, { currency: 'JPY' })).toBe('¥2,801.6');
    expect(formatCurrency(2604.5, { currency: 'GBX' })).toBe('2,604.50p');
  });

  it('signs changes in any currency', () => {
    expect(formatSignedCurrency(-0.42, 'AED')).toBe('-AED\u00a00.42');
    expect(formatSignedCurrency(12.5, 'GBX')).toBe('+12.50p');
  });
});

describe('URL helpers', () => {
  it('parses the market, defaulting to the US', () => {
    expect(parseMarket('ae')).toBe('ae');
    expect(parseMarket('JP')).toBe('jp');
    expect(parseMarket('mars')).toBe('us');
    expect(parseMarket(undefined)).toBe('us');
  });

  it('clamps the page to the available range', () => {
    expect(parsePage('3', 7)).toBe(3);
    expect(parsePage('99', 7)).toBe(7);
    expect(parsePage('-2', 7)).toBe(1);
    expect(parsePage('abc', 7)).toBe(1);
    expect(parsePage(undefined, 0)).toBe(1);
  });

  it('collapses long page lists', () => {
    expect(generatePagination(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(generatePagination(2, 10)).toEqual([1, 2, 3, '...', 9, 10]);
    expect(generatePagination(9, 10)).toEqual([1, 2, '...', 8, 9, 10]);
    expect(generatePagination(5, 10)).toEqual([1, '...', 4, 5, 6, '...', 10]);
  });
});

describe('formatRelativeTime', () => {
  const now = Date.UTC(2026, 11, 17, 12, 0);
  const ago = (ms: number) => formatRelativeTime(now - ms, now);
  const MIN = 60_000;

  it('reads naturally from seconds to weeks', () => {
    expect(ago(20_000)).toBe('just now');
    expect(ago(-5_000)).toBe('just now');
    expect(ago(5 * MIN)).toBe('5 min ago');
    expect(ago(3 * 60 * MIN)).toBe('3 h ago');
    expect(ago(30 * 60 * MIN)).toBe('yesterday');
    expect(ago(4 * 24 * 60 * MIN)).toBe('4 days ago');
    expect(ago(10 * 24 * 60 * MIN)).toBe('7 Dec');
  });
});
