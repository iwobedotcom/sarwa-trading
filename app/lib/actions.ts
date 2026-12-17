'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { isKnownSymbol } from '@/app/lib/market/instruments';
import {
  applyStar,
  parseWatchlist,
  serializeWatchlist,
  WATCHLIST_COOKIE,
} from '@/app/lib/watchlist';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

const StarSchema = z.object({
  symbol: z
    .string()
    .trim()
    .toUpperCase()
    .refine(isKnownSymbol, { message: 'Unknown symbol.' }),
  starred: z.boolean(),
});

export type WatchlistState = { ok: true } | { ok: false; message: string };

/**
 * Stars or unstars a stock. Setting the cookie makes Next re-render the current page,
 * so every star, list and count on screen picks up the change in the same round trip.
 */
export async function setStarred(
  symbol: string,
  starred: boolean,
): Promise<WatchlistState> {
  const parsed = StarSchema.safeParse({ symbol, starred });
  if (!parsed.success) {
    return { ok: false, message: 'That stock could not be updated.' };
  }

  try {
    const store = await cookies();
    const current = parseWatchlist(store.get(WATCHLIST_COOKIE)?.value);
    const next = applyStar(current, parsed.data.symbol, parsed.data.starred);
    store.set(WATCHLIST_COOKIE, serializeWatchlist(next), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: ONE_YEAR_IN_SECONDS,
    });
    return { ok: true };
  } catch (error) {
    console.error('Watchlist error:', error);
    return { ok: false, message: 'Could not update your watchlist.' };
  }
}
