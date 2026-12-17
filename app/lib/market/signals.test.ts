import { describe, expect, it } from 'vitest';
import { ar as arDictionary } from '@/app/lib/i18n/dictionaries/ar';
import { en } from '@/app/lib/i18n/dictionaries/en';
import { describeSignal } from '@/app/lib/i18n/signals';
import type { MarketFacts, Quote, Signal } from '@/app/lib/definitions';
import { quoteAt } from '@/app/lib/market/engine';
import { getInstrument, instruments } from '@/app/lib/market/instruments';
import { computeFacts, deriveSignals } from '@/app/lib/market/signals';

const NOW = Date.UTC(2026, 11, 17, 12);

const facts: MarketFacts = {
  symbol: 'TEST',
  currency: 'USD',
  high30: 110,
  low30: 90,
  high52: 120,
  low52: 80,
  ma50: 100,
  previousClose: 101,
  streak: 1,
  volumeRatio: 1,
};
const quote = (price: number, changePercent = 0): Quote => ({
  symbol: 'TEST',
  price,
  change: 0,
  changePercent,
  timestamp: NOW,
});
const kinds = (f: MarketFacts, q: Quote) =>
  deriveSignals(f, q).map((s) => `${s.kind}:${s.direction}`);

describe('computeFacts', () => {
  it('produces consistent ranges for every stock', () => {
    for (const instrument of instruments) {
      const f = computeFacts(instrument, NOW);
      expect(f.low52).toBeLessThanOrEqual(f.low30);
      expect(f.low30).toBeLessThan(f.high30);
      expect(f.high30).toBeLessThanOrEqual(f.high52);
      expect(f.ma50).toBeGreaterThan(f.low52);
      expect(f.ma50).toBeLessThan(f.high52);
      expect(f.volumeRatio).toBeGreaterThan(0);
    }
  });

  it('is deterministic', () => {
    const aapl = getInstrument('AAPL')!;
    expect(computeFacts(aapl, NOW)).toEqual(computeFacts(aapl, NOW));
  });
});

const title = (signal: Signal | undefined) =>
  signal ? describeSignal(signal, 'en', en.signals).title : undefined;

describe('deriveSignals', () => {
  it('is quiet when nothing unusual is happening', () => {
    expect(deriveSignals(facts, quote(100.5))).toEqual([]);
  });

  it('reports the widest range a price breaks out of', () => {
    expect(kinds(facts, quote(112))).toEqual(['range-high:up']);
    expect(title(deriveSignals(facts, quote(121))[0])).toBe(
      'At a 52-week high',
    );
    expect(title(deriveSignals(facts, quote(85))[0])).toBe('At a 30-day low');
    expect(title(deriveSignals(facts, quote(79))[0])).toBe('At a 52-week low');
  });

  it('reports big 24h moves in either direction', () => {
    expect(title(deriveSignals(facts, quote(100.5, 3.2))[0])).toBe(
      'Up 3.20% in 24 hours',
    );
    expect(title(deriveSignals(facts, quote(100.5, -2.6))[0])).toBe(
      'Down 2.60% in 24 hours',
    );
    expect(deriveSignals(facts, quote(100.5, 2.4))).toEqual([]);
  });

  it('reports a fresh cross of the 50-day average only on the crossing', () => {
    expect(kinds({ ...facts, previousClose: 99 }, quote(100.6))).toEqual([
      'ma-cross:up',
    ]);
    expect(kinds({ ...facts, previousClose: 101 }, quote(99.4))).toEqual([
      'ma-cross:down',
    ]);
    // Already above it yesterday: no news.
    expect(kinds({ ...facts, previousClose: 101 }, quote(100.6))).toEqual([]);
    // Within the 0.5% margin it's noise, not a cross.
    expect(kinds({ ...facts, previousClose: 99 }, quote(100.3))).toEqual([]);
  });

  it('reports streaks and heavy volume', () => {
    expect(
      title(deriveSignals({ ...facts, streak: -5 }, quote(100.5))[0]),
    ).toBe('Down 5 days in a row');
    expect(kinds({ ...facts, streak: 3 }, quote(100.5))).toEqual([]);
    expect(kinds({ ...facts, volumeRatio: 1.8 }, quote(100.5))).toEqual([
      'volume:neutral',
    ]);
  });

  it('sorts the strongest first, with stable unique ids', () => {
    const signals = deriveSignals(
      { ...facts, streak: 4, volumeRatio: 2 },
      quote(121, 4),
    );
    const strengths = signals.map((s) => s.strength);
    expect(strengths).toEqual([...strengths].sort((a, b) => b - a));
    expect(signals[0]?.kind).toBe('range-high');
    expect(new Set(signals.map((s) => s.id)).size).toBe(signals.length);
  });

  it('agrees with the engine for real stocks', () => {
    for (const instrument of instruments) {
      const q = quoteAt(instrument, NOW);
      for (const signal of deriveSignals(computeFacts(instrument, NOW), q)) {
        expect(signal.symbol).toBe(instrument.symbol);
        if (signal.kind === 'big-move') {
          expect(Math.abs(q.changePercent)).toBeGreaterThanOrEqual(2.5);
        }
      }
    }
  });
});

describe('describeSignal', () => {
  it('writes Arabic with the right plural form and Latin numbers', () => {
    const ar = (days: number) =>
      describeSignal(
        {
          id: 'x',
          symbol: 'EMAAR.AE',
          kind: 'streak',
          direction: days > 0 ? 'up' : 'down',
          strength: 1,
          message: { key: 'streak', days },
        },
        'ar',
        arDictionary.signals,
      ).title;
    expect(ar(5)).toBe('ارتفع 5 أيام متتالية');
    expect(ar(-12)).toBe('انخفض 12 يومًا متتاليًا');
  });
});
