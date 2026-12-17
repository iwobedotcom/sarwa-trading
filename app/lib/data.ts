import { cacheLife, io } from 'next/cache';
import { cookies } from 'next/headers';
import { cache } from 'react';
import {
  ACTIVITY_COOKIE,
  mergeActivity,
  parseStarEvents,
  parseViews,
  RECENT_VIEWS_COOKIE,
  serializeViews,
} from '@/app/lib/activity';
import type {
  ActivityEvent,
  Candle,
  Instrument,
  MarketFacts,
  MarketId,
  Quote,
  Range,
} from '@/app/lib/definitions';
import {
  DAY,
  getCandles,
  getSparkline,
  quoteAt,
} from '@/app/lib/market/engine';
import {
  getInstrument,
  instruments,
  instrumentsIn,
} from '@/app/lib/market/instruments';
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

/** Snapshot rows for one market, in catalogue order. */
export async function fetchMarketRows(market: MarketId): Promise<MarketRow[]> {
  const rows = await fetchMarketSnapshot();
  return rows.filter((row) => row.instrument.market === market);
}

/** Other listings in the same market and sector, topped up with that market's movers. */
export async function fetchRelatedStocks(
  symbol: string,
  limit = 5,
): Promise<MarketRow[]> {
  const rows = await fetchMarketSnapshot();
  const self = rows.find((row) => row.instrument.symbol === symbol);
  const others = rows.filter(
    (row) =>
      row.instrument.symbol !== symbol &&
      row.instrument.market === self?.instrument.market,
  );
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

/** Stocks this browser opened recently, newest first, with snapshot prices. */
export async function fetchRecentlyViewed(limit = 6) {
  const [store, rows] = await Promise.all([cookies(), fetchMarketSnapshot()]);
  const views = parseViews(store.get(RECENT_VIEWS_COOKIE)?.value);
  const bySymbol = new Map(rows.map((row) => [row.instrument.symbol, row]));
  return {
    // What was rendered, so the browser can tell when its cookie has moved on.
    rendered: serializeViews(views),
    rows: views
      .slice(0, limit)
      .flatMap((view) => bySymbol.get(view.symbol) ?? []),
  };
}

export type ActivityItem = ActivityEvent & { name: string };

/** Views and watchlist changes as one timeline, newest first. */
export async function fetchActivity(limit = 10) {
  // Relative times use the request's clock, so this can't run during prerendering
  // (cookies alone don't prevent that with partial prefetching).
  await io();
  const store = await cookies();
  const views = parseViews(store.get(RECENT_VIEWS_COOKIE)?.value);
  const events = mergeActivity(
    views,
    parseStarEvents(store.get(ACTIVITY_COOKIE)?.value),
    limit,
  );
  return {
    rendered: serializeViews(views),
    // Request time, so relative times render the same on the server and in the first
    // client render.
    now: Date.now(),
    items: events.flatMap((event): ActivityItem[] => {
      const instrument = getInstrument(event.symbol);
      return instrument ? [{ ...event, name: instrument.name }] : [];
    }),
  };
}

/** What the client needs to derive live signals for one stock. */
export type SignalInput = { name: string; facts: MarketFacts; quote: Quote };

/**
 * Facts come from completed days only, so they change once a day: cached per market and
 * day rather than recomputed (a year of candles per listing) on every request.
 */
async function factsForDay(
  market: MarketId,
  dayStart: number,
): Promise<MarketFacts[]> {
  'use cache';
  cacheLife('days');
  return instrumentsIn(market).map((instrument) =>
    computeFacts(instrument, dayStart),
  );
}

/** Signal inputs for a whole market, or for one listing. */
export async function fetchSignalInputs(
  scope: { market: MarketId } | { symbol: string },
): Promise<SignalInput[]> {
  const market =
    'market' in scope ? scope.market : getInstrument(scope.symbol)?.market;
  if (!market) return [];
  await io();
  try {
    const dayStart = Math.floor(Date.now() / DAY) * DAY;
    const [facts, rows] = await Promise.all([
      factsForDay(market, dayStart),
      fetchMarketRows(market),
    ]);
    const bySymbol = new Map(facts.map((f) => [f.symbol, f]));
    return rows
      .filter(
        (row) => 'market' in scope || row.instrument.symbol === scope.symbol,
      )
      .flatMap(({ instrument, quote }) => {
        const f = bySymbol.get(instrument.symbol);
        return f ? [{ name: instrument.name, facts: f, quote }] : [];
      });
  } catch (error) {
    console.error('Signals error:', error);
    throw new Error('Failed to load market signals.');
  }
}
