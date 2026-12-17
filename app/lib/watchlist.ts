import { isKnownSymbol } from '@/app/lib/market/instruments';

// Cookie format helpers, kept free of Next APIs so they're easy to test.

export const WATCHLIST_COOKIE = 'sarwa-watchlist';
export const WATCHLIST_LIMIT = 50;

/**
 * Reads the cookie value defensively: it comes from the browser, so it may be stale
 * (a delisted symbol), hand-edited or garbage. Order is kept (oldest star first).
 */
export function parseWatchlist(value: string | undefined): string[] {
  if (!value) return [];
  const symbols = value
    .split(',')
    .map((symbol) => symbol.trim().toUpperCase())
    .filter(isKnownSymbol);
  return [...new Set(symbols)].slice(0, WATCHLIST_LIMIT);
}

export const serializeWatchlist = (symbols: readonly string[]) =>
  symbols.join(',');

/** Sets (rather than flips) membership, so a repeated request can't undo itself. */
export function applyStar(
  symbols: readonly string[],
  symbol: string,
  starred: boolean,
): string[] {
  const without = symbols.filter((s) => s !== symbol);
  return starred ? [...without, symbol].slice(-WATCHLIST_LIMIT) : without;
}
