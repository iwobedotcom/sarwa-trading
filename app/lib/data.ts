import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { cache } from 'react';
import type {
  Candle,
  Instrument,
  MarketFacts,
  Quote,
  Range,
} from '@/app/lib/definitions';
import { getCandles, getSparkline, quoteAt } from '@/app/lib/market/engine';
import { getInstrument, instruments } from '@/app/lib/market/instruments';
import { computeFacts } from '@/app/lib/market/signals';
import { parseWatchlist, WATCHLIST_COOKIE } from '@/app/lib/watchlist';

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

export type KeyStats = {
  open: number;
  high: number;
  low: number;
  volume: number;
  yearHigh: number;
  yearLow: number;
};

export type StockDetail = {
  instrument: Instrument;
  quote: Quote;
  candles: Candle[];
};

/** Quote plus chart candles for one stock and range, per request. */
export async function fetchStockChart(
  symbol: string,
  range: Range,
): Promise<StockDetail | undefined> {
  await io();
  const instrument = getInstrument(symbol);
  if (!instrument) return undefined;
  try {
    const now = Date.now();
    return {
      instrument,
      quote: quoteAt(instrument, now),
      candles: getCandles(instrument, range, now),
    };
  } catch (error) {
    console.error('Market data error:', error);
    throw new Error(`Failed to load the chart for ${symbol}.`);
  }
}

/** Last-24h open/high/low/volume and the 52-week range. */
export const fetchKeyStats = cache(
  async (symbol: string): Promise<KeyStats | undefined> => {
    await io();
    const instrument = getInstrument(symbol);
    if (!instrument) return undefined;
    try {
      const now = Date.now();
      const day = getCandles(instrument, '1D', now);
      const year = getCandles(instrument, '1Y', now);
      return {
        open: day[0]!.open,
        high: Math.max(...day.map((c) => c.high)),
        low: Math.min(...day.map((c) => c.low)),
        volume: day.reduce((sum, c) => sum + c.volume, 0),
        yearHigh: Math.max(...year.map((c) => c.high)),
        yearLow: Math.min(...year.map((c) => c.low)),
      };
    } catch (error) {
      console.error('Market data error:', error);
      throw new Error(`Failed to load key stats for ${symbol}.`);
    }
  },
);

/** Other stocks in the same sector, topped up with the biggest movers. */
export async function fetchRelatedStocks(
  symbol: string,
  limit = 5,
): Promise<MarketRow[]> {
  const rows = await fetchMarketSnapshot();
  const self = rows.find((row) => row.instrument.symbol === symbol);
  const others = rows.filter((row) => row.instrument.symbol !== symbol);
  const sameSector = others.filter(
    (row) => row.instrument.sector === self?.instrument.sector,
  );
  const movers = others
    .filter((row) => !sameSector.includes(row))
    .sort(
      (a, b) =>
        Math.abs(b.quote.changePercent) - Math.abs(a.quote.changePercent),
    );
  return [...sameSector, ...movers].slice(0, limit);
}

/** The visitor's starred symbols, oldest first. */
export const fetchWatchlist = cache(async (): Promise<string[]> => {
  const store = await cookies();
  return parseWatchlist(store.get(WATCHLIST_COOKIE)?.value);
});

/** Snapshot rows for the starred stocks, in the order they were starred. */
export async function fetchWatchlistRows(): Promise<MarketRow[]> {
  const [symbols, rows] = await Promise.all([
    fetchWatchlist(),
    fetchMarketSnapshot(),
  ]);
  const bySymbol = new Map(rows.map((row) => [row.instrument.symbol, row]));
  return symbols.flatMap((symbol) => bySymbol.get(symbol) ?? []);
}

/** What the client needs to derive live signals for one stock. */
export type SignalInput = { name: string; facts: MarketFacts; quote: Quote };

const fetchAllFacts = cache(async (): Promise<Map<string, MarketFacts>> => {
  await io();
  try {
    const now = Date.now();
    return new Map(
      instruments.map((instrument) => [
        instrument.symbol,
        computeFacts(instrument, now),
      ]),
    );
  } catch (error) {
    console.error('Signals error:', error);
    throw new Error('Failed to load market signals.');
  }
});

/** Signal inputs for the whole market, or for one stock when `symbol` is given. */
export async function fetchSignalInputs(
  symbol?: string,
): Promise<SignalInput[]> {
  const [facts, rows] = await Promise.all([
    fetchAllFacts(),
    fetchMarketSnapshot(),
  ]);
  return rows
    .filter((row) => !symbol || row.instrument.symbol === symbol)
    .flatMap(({ instrument, quote }) => {
      const f = facts.get(instrument.symbol);
      return f ? [{ name: instrument.name, facts: f, quote }] : [];
    });
}
