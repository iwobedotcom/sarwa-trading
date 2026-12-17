import { describe, expect, it } from 'vitest';
import { RANGES } from '@/app/lib/definitions';
import {
  DAY,
  getCandles,
  getSparkline,
  priceAt,
  quoteAt,
  RANGE_CONFIG,
  SECOND,
  tradesAt,
} from '@/app/lib/market/engine';
import { getInstrument, instruments } from '@/app/lib/market/instruments';

const NOW = Date.UTC(2026, 11, 17, 14, 30, 12, 345);
const aapl = getInstrument('AAPL')!;

describe('priceAt', () => {
  it('is deterministic for the same instrument and time', () => {
    expect(priceAt(aapl, NOW)).toBe(priceAt(aapl, NOW));
  });

  it('differs between instruments', () => {
    const msft = getInstrument('MSFT')!;
    expect(priceAt(aapl, NOW)).not.toBe(priceAt(msft, NOW));
  });

  it('stays positive, finite and near its base level for every instrument over five years', () => {
    // One assertion over the whole sweep: ~200 instruments × 600 samples of
    // individual expects is slow enough to trip the test timeout.
    const outOfRange: string[] = [];
    for (const instrument of instruments) {
      for (let t = NOW - 5 * 365 * DAY; t <= NOW; t += 3 * DAY) {
        const ratio = priceAt(instrument, t) / instrument.basePrice;
        if (!(Number.isFinite(ratio) && ratio > 0.2 && ratio < 3)) {
          outOfRange.push(`${instrument.symbol} @ ${t}: ${ratio}`);
        }
      }
    }
    expect(outOfRange).toEqual([]);
  });

  it('keeps present-day prices within 40% of their familiar level', () => {
    for (const instrument of instruments) {
      const ratio = priceAt(instrument, NOW) / instrument.basePrice;
      expect(ratio).toBeGreaterThan(0.6);
      expect(ratio).toBeLessThan(1.4);
    }
  });

  it('moves by small, realistic amounts from one second to the next', () => {
    for (let t = NOW; t < NOW + 600 * SECOND; t += SECOND) {
      const move = Math.abs(priceAt(aapl, t + SECOND) / priceAt(aapl, t) - 1);
      expect(move).toBeLessThan(0.005);
    }
  });

  it('rounds prices to cents', () => {
    const price = priceAt(aapl, NOW);
    expect(Math.round(price * 100) / 100).toBe(price);
  });
});

describe('quoteAt', () => {
  it('aligns to the start of the second and reports the 24h change', () => {
    const quote = quoteAt(aapl, NOW);
    const aligned = Math.floor(NOW / SECOND) * SECOND;
    const previous = priceAt(aapl, aligned - DAY);

    expect(quote.timestamp).toBe(aligned);
    expect(quote.price).toBe(priceAt(aapl, aligned));
    expect(quote.change).toBeCloseTo(quote.price - previous, 2);
    expect(quote.changePercent).toBeCloseTo(
      ((quote.price - previous) / previous) * 100,
      1,
    );
  });
});

describe('tradesAt', () => {
  it('trades in most, but not all, ticks', () => {
    let trades = 0;
    const ticks = 2_000;
    for (let i = 0; i < ticks; i++) {
      if (tradesAt(aapl, NOW + i * SECOND)) trades++;
    }
    expect(trades / ticks).toBeGreaterThan(0.6);
    expect(trades / ticks).toBeLessThan(0.8);
  });
});

describe('getCandles', () => {
  it.each(RANGES)(
    'covers the %s range with ordered, valid candles',
    (range) => {
      const { span, interval } = RANGE_CONFIG[range];
      const candles = getCandles(aapl, range, NOW);

      expect(candles.length).toBeGreaterThanOrEqual(
        Math.floor(span / interval),
      );
      expect(candles.length).toBeLessThanOrEqual(
        Math.ceil(span / interval) + 1,
      );
      expect(candles[0]!.time).toBeGreaterThanOrEqual(NOW - span);

      candles.forEach((candle, i) => {
        if (i > 0) expect(candle.time - candles[i - 1]!.time).toBe(interval);
        expect(candle.high).toBeGreaterThanOrEqual(
          Math.max(candle.open, candle.close),
        );
        expect(candle.low).toBeLessThanOrEqual(
          Math.min(candle.open, candle.close),
        );
        expect(candle.volume).toBeGreaterThan(0);
      });
    },
  );

  it('closes its last candle at the live price, so charts join the feed', () => {
    for (const range of RANGES) {
      const candles = getCandles(aapl, range, NOW);
      expect(candles.at(-1)!.close).toBe(quoteAt(aapl, NOW).price);
    }
  });

  it('is identical when requested twice (same server and client history)', () => {
    expect(getCandles(aapl, '1W', NOW)).toEqual(getCandles(aapl, '1W', NOW));
  });
});

describe('getSparkline', () => {
  it('returns the requested number of points ending at the live price', () => {
    const points = getSparkline(aapl, NOW, 32);
    expect(points).toHaveLength(32);
    expect(points.at(-1)).toBe(quoteAt(aapl, NOW).price);
  });

  it('agrees with the 24h change for every instrument, so its colour matches', () => {
    for (const instrument of instruments) {
      const points = getSparkline(instrument, NOW);
      const quote = quoteAt(instrument, NOW);
      expect(points[0]).toBeCloseTo(quote.price - quote.change, 2);
    }
  });
});
