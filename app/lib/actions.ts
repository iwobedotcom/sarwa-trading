'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import {
  ACTIVITY_COOKIE,
  parseStarEvents,
  RECENT_VIEWS_COOKIE,
  recordStarEvent,
  serializeStarEvents,
} from '@/app/lib/activity';
import { isKnownSymbol } from '@/app/lib/market/instruments';
import {
  applyStar,
  parseWatchlist,
  serializeWatchlist,
  WATCHLIST_COOKIE,
} from '@/app/lib/watchlist';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: ONE_YEAR_IN_SECONDS,
} as const;

const StarSchema = z.object({
  symbol: z
    .string()
    .trim()
    .toUpperCase()
    .refine(isKnownSymbol, { message: 'Unknown symbol.' }),
  starred: z.boolean(),
});

/** Errors are codes, not text: actions can't read the locale, the button translates. */
export type WatchlistState =
  { ok: true } | { ok: false; error: 'invalid' | 'failed' };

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
    return { ok: false, error: 'invalid' };
  }

  try {
    const store = await cookies();
    const current = parseWatchlist(store.get(WATCHLIST_COOKIE)?.value);
    const next = applyStar(current, parsed.data.symbol, parsed.data.starred);
    store.set(WATCHLIST_COOKIE, serializeWatchlist(next), COOKIE_OPTIONS);

    // Only real changes go in the activity feed, not a repeat of the current state.
    if (current.includes(parsed.data.symbol) !== parsed.data.starred) {
      const events = recordStarEvent(
        parseStarEvents(store.get(ACTIVITY_COOKIE)?.value),
        {
          kind: parsed.data.starred ? 'star' : 'unstar',
          symbol: parsed.data.symbol,
          at: Date.now(),
        },
      );
      store.set(ACTIVITY_COOKIE, serializeStarEvents(events), COOKIE_OPTIONS);
    }
    return { ok: true };
  } catch (error) {
    console.error('Watchlist error:', error);
    return { ok: false, error: 'failed' };
  }
}

/** Forgets recently viewed stocks. Form action, so it works before JavaScript loads. */
export async function clearRecentlyViewed() {
  (await cookies()).delete(RECENT_VIEWS_COOKIE);
}

/** Forgets the whole activity history: views and watchlist changes. */
export async function clearActivity() {
  const store = await cookies();
  store.delete(RECENT_VIEWS_COOKIE);
  store.delete(ACTIVITY_COOKIE);
}
