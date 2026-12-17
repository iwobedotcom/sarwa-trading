import { describe, expect, it } from 'vitest';
import {
  applyStar,
  parseWatchlist,
  serializeWatchlist,
  WATCHLIST_LIMIT,
} from '@/app/lib/watchlist';

describe('parseWatchlist', () => {
  it('returns an empty list for a missing cookie', () => {
    expect(parseWatchlist(undefined)).toEqual([]);
    expect(parseWatchlist('')).toEqual([]);
  });

  it('normalises, de-duplicates and drops unknown symbols, keeping order', () => {
    expect(parseWatchlist(' msft,AAPL,NOPE,,msft,<script>')).toEqual([
      'MSFT',
      'AAPL',
    ]);
  });

  it('round-trips through serializeWatchlist', () => {
    expect(parseWatchlist(serializeWatchlist(['NVDA', 'TSLA']))).toEqual([
      'NVDA',
      'TSLA',
    ]);
  });
});

describe('applyStar', () => {
  it('adds to the end and removes in place', () => {
    expect(applyStar(['AAPL'], 'MSFT', true)).toEqual(['AAPL', 'MSFT']);
    expect(applyStar(['AAPL', 'MSFT'], 'AAPL', false)).toEqual(['MSFT']);
  });

  it('is idempotent', () => {
    expect(applyStar(['AAPL'], 'AAPL', true)).toEqual(['AAPL']);
    expect(applyStar(['AAPL'], 'MSFT', false)).toEqual(['AAPL']);
  });

  it('caps the list length', () => {
    const full = Array.from({ length: WATCHLIST_LIMIT }, (_, i) => `S${i}`);
    const next = applyStar(full, 'AAPL', true);
    expect(next).toHaveLength(WATCHLIST_LIMIT);
    expect(next.at(-1)).toBe('AAPL');
  });
});
