import { describe, expect, it } from 'vitest';
import {
  getInstrument,
  instruments,
  isKnownSymbol,
} from '@/app/lib/market/instruments';

describe('instruments', () => {
  it('has unique, upper-case, URL-safe symbols', () => {
    const symbols = instruments.map((i) => i.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    symbols.forEach((symbol) => expect(symbol).toMatch(/^[A-Z]{1,5}$/));
  });

  it('has sensible simulation parameters', () => {
    for (const instrument of instruments) {
      expect(instrument.basePrice).toBeGreaterThan(0);
      expect(instrument.volatility).toBeGreaterThan(0);
      expect(instrument.volatility).toBeLessThan(1);
      expect(Math.abs(instrument.drift)).toBeLessThan(0.5);
    }
  });

  it('looks symbols up case-insensitively', () => {
    expect(getInstrument('aapl')?.name).toBe('Apple Inc.');
    expect(isKnownSymbol('nvda')).toBe(true);
    expect(isKnownSymbol('NOPE')).toBe(false);
  });
});
