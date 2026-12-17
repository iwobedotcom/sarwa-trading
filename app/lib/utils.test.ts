import { describe, expect, it } from 'vitest';
import { parseChartType, parseRange } from '@/app/lib/utils';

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
