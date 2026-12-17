import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatSignedCurrency,
  parseChartType,
  parseRange,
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
