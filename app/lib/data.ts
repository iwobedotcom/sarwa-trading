import { io } from 'next/cache';
import { cache } from 'react';
import type { Instrument, Quote } from '@/app/lib/definitions';
import { getSparkline, quoteAt } from '@/app/lib/market/engine';
import { instruments } from '@/app/lib/market/instruments';

export type MarketRow = {
  instrument: Instrument;
  quote: Quote;
  /** Prices over the last 24 hours, oldest first. */
  sparkline: number[];
};

/**
 * Every instrument with its current quote and 24h sparkline, computed per request.
 * `cache` dedupes it across the components that render one page.
 */
export const fetchMarketSnapshot = cache(async (): Promise<MarketRow[]> => {
  // Prices depend on the current time, so this must not be baked in at build time.
  await io();
  try {
    const now = Date.now();
    return instruments.map((instrument) => ({
      instrument,
      quote: quoteAt(instrument, now),
      sparkline: getSparkline(instrument, now, 48),
    }));
  } catch (error) {
    console.error('Market data error:', error);
    throw new Error('Failed to load market data.');
  }
});
