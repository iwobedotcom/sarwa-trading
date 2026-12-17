import { describe, expect, it } from 'vitest';
import { MARKET_IDS } from '@/app/lib/definitions';
import {
  currencyOf,
  getInstrument,
  instruments,
  instrumentsIn,
  isKnownSymbol,
} from '@/app/lib/market/instruments';
import { getMarket } from '@/app/lib/market/markets';

const SUFFIX: Record<string, string> = {
  us: '',
  ae: '.AE',
  sa: '.SR',
  in: '.NS',
  gb: '.L',
  jp: '.T',
};

describe('instruments', () => {
  it('has unique, upper-case, URL-safe symbols with the right market suffix', () => {
    const symbols = instruments.map((i) => i.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    for (const instrument of instruments) {
      expect(instrument.symbol).toMatch(/^[A-Z0-9]{1,12}(\.[A-Z]{1,2})?$/);
      expect(instrument.symbol.length).toBeLessThanOrEqual(20); // protocol limit
      const suffix = SUFFIX[instrument.market]!;
      if (suffix) expect(instrument.symbol.endsWith(suffix)).toBe(true);
      else expect(instrument.symbol).not.toContain('.');
    }
  });

  it('lists every market, each in its own currency and exchanges', () => {
    for (const id of MARKET_IDS) {
      const market = getMarket(id);
      const listed = instrumentsIn(id);
      expect(listed.length).toBeGreaterThanOrEqual(12);
      for (const instrument of listed) {
        expect(instrument.currency).toBe(market.currency);
        expect(market.exchanges).toContain(instrument.exchange);
      }
    }
    expect(
      instruments.filter((i) => i.assetClass === 'etf').length,
    ).toBeGreaterThanOrEqual(10);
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
    expect(getInstrument('emaar.ae')?.name).toBe('Emaar Properties');
    expect(isKnownSymbol('2222.sr')).toBe(true);
    expect(isKnownSymbol('NOPE')).toBe(false);
  });

  it('knows each listing’s currency', () => {
    expect(currencyOf('AAPL')).toBe('USD');
    expect(currencyOf('FAB.AE')).toBe('AED');
    expect(currencyOf('7203.T')).toBe('JPY');
    expect(currencyOf('SHEL.L')).toBe('GBX');
  });
});
