import type { ActivityEvent } from '@/app/lib/definitions';
import { isKnownSymbol } from '@/app/lib/market/instruments';

// Per-browser history (record 0015), in two cookies because it has two writers. Stock
// pages are prerendered, so the server never sees a view: the browser records views
// itself. Watchlist changes are recorded by the setStarred action, next to the star.
// These helpers have no Next or DOM imports, so both sides and the tests share them.

export const RECENT_VIEWS_COOKIE = 'sarwa-recent';
export const ACTIVITY_COOKIE = 'sarwa-activity';
export const RECENT_VIEWS_LIMIT = 12;
export const ACTIVITY_LIMIT = 20;

/** Starring and unstarring the same stock within this window keeps only the last one. */
const COLLAPSE_WINDOW_MS = 60_000;

// "|" and ":" are valid in cookie values without encoding, and never appear in symbols.
const ENTRY = '|';
const FIELD = ':';

type View = ActivityEvent & { kind: 'view' };
type StarEvent = ActivityEvent & { kind: 'star' | 'unstar' };

const toSeconds = (ms: number) => Math.floor(ms / 1000);

function decode(value: string) {
  if (!value.includes('%')) return value;
  try {
    return decodeURIComponent(value);
  } catch {
    // A stray "%" makes decoding fail; the entries themselves are still checked one by one.
    return value;
  }
}

function parseTime(raw: string | undefined): number | null {
  if (!raw || !/^\d{1,12}$/.test(raw)) return null;
  return Number(raw) * 1000;
}

/** Newest first, one entry per stock. Anything malformed or unknown is dropped. */
export function parseViews(value: string | undefined): View[] {
  if (!value) return [];
  const seen = new Set<string>();
  const views: View[] = [];
  for (const entry of decode(value).split(ENTRY)) {
    const [symbol = '', time] = entry.split(FIELD);
    const at = parseTime(time);
    if (at === null || !isKnownSymbol(symbol) || seen.has(symbol)) continue;
    seen.add(symbol);
    views.push({ kind: 'view', symbol, at });
  }
  return views.slice(0, RECENT_VIEWS_LIMIT);
}

export const serializeViews = (views: readonly View[]) =>
  views.map((v) => `${v.symbol}${FIELD}${toSeconds(v.at)}`).join(ENTRY);

/** Moves the stock to the front, so revisiting it doesn't add a duplicate. */
export function recordView(
  views: readonly View[],
  symbol: string,
  at: number,
): View[] {
  return [
    { kind: 'view' as const, symbol, at },
    ...views.filter((v) => v.symbol !== symbol),
  ].slice(0, RECENT_VIEWS_LIMIT);
}

const KIND_CODES = { s: 'star', u: 'unstar' } as const;

/** Watchlist changes, newest first. */
export function parseStarEvents(value: string | undefined): StarEvent[] {
  if (!value) return [];
  const events: StarEvent[] = [];
  for (const entry of decode(value).split(ENTRY)) {
    const [code = '', symbol = '', time] = entry.split(FIELD);
    const kind = KIND_CODES[code as keyof typeof KIND_CODES];
    const at = parseTime(time);
    if (!kind || at === null || !isKnownSymbol(symbol)) continue;
    events.push({ kind, symbol, at });
  }
  return events.slice(0, ACTIVITY_LIMIT);
}

export const serializeStarEvents = (events: readonly StarEvent[]) =>
  events
    .map((e) =>
      [e.kind === 'star' ? 's' : 'u', e.symbol, toSeconds(e.at)].join(FIELD),
    )
    .join(ENTRY);

/**
 * Adds a watchlist change. Toggling the same star back and forth within a minute
 * collapses to the final state, so a few stray clicks don't fill the feed.
 */
export function recordStarEvent(
  events: readonly StarEvent[],
  event: StarEvent,
): StarEvent[] {
  const rest = events.filter(
    (e) => e.symbol !== event.symbol || event.at - e.at > COLLAPSE_WINDOW_MS,
  );
  return [event, ...rest].slice(0, ACTIVITY_LIMIT);
}

/** One timeline, newest first. */
export function mergeActivity(
  views: readonly ActivityEvent[],
  starEvents: readonly ActivityEvent[],
  limit: number,
): ActivityEvent[] {
  return [...views, ...starEvents].sort((a, b) => b.at - a.at).slice(0, limit);
}
