import type { ConnectionStatus, Quote } from '@/app/lib/definitions';
import type { FeedSource, PriceFeed } from '@/app/lib/realtime/price-feed';
import { directionOf, type Direction } from '@/app/lib/utils';

export type PriceEntry = {
  quote: Quote;
  /** Direction of the latest move, for flashing the price green or red. */
  direction: Direction;
};

type Listener = () => void;

export type FeedHealth = {
  status: ConnectionStatus;
  /** True when the prices on screen can no longer be trusted to be current. */
  stale: boolean;
  /** Market time of the newest quote received, for "prices as of …". */
  asOf: number | null;
};

type StoreOptions = {
  unsubscribeDelay?: number;
  /** A live socket that sends nothing for this long counts as stalled. */
  staleAfter?: number;
  /** Reconnects quicker than this don't flag prices as stale, to avoid flicker. */
  reconnectGrace?: number;
  now?: () => number;
};

/**
 * Client-side cache of live quotes, designed for `useSyncExternalStore`.
 *
 * - Listeners are per symbol, so a tick re-renders only the components showing it.
 * - Subscriptions are reference-counted: the feed subscribes when the first component
 *   needs a symbol and unsubscribes a little after the last one goes, so navigating
 *   between pages that share symbols doesn't churn the socket.
 * - Entries are immutable; each update replaces the object, which is what
 *   `useSyncExternalStore` uses to detect changes.
 * - A watchdog derives feed health: prices are stale when the connection has been down
 *   past a short grace period, or when it claims to be live but has gone silent.
 */
export function createPriceStore(
  feed: PriceFeed,
  {
    unsubscribeDelay = 5_000,
    staleAfter = 5_000,
    reconnectGrace = 1_500,
    now = Date.now,
  }: StoreOptions = {},
) {
  const entries = new Map<string, PriceEntry>();
  const symbolListeners = new Map<string, Set<Listener>>();
  const statusListeners = new Set<Listener>();
  const refCounts = new Map<string, number>();
  const pendingRelease = new Map<string, ReturnType<typeof setTimeout>>();
  const groupSnapshots = new Map<string, (PriceEntry | undefined)[]>();
  let status: ConnectionStatus = 'connecting';
  let started = false;
  let statusSince = now();
  let lastActivity = now();
  let newestQuoteAt: number | null = null;
  let health: FeedHealth = { status, stale: false, asOf: null };
  let source: FeedSource = feed.kind;
  let watchdog: ReturnType<typeof setInterval> | undefined;

  function ensureStarted() {
    if (started) return;
    started = true;
    lastActivity = now();
    feed.start({
      onQuotes: applyQuotes,
      onStatus: setStatus,
      onSource: (next) => {
        source = next;
        statusListeners.forEach((listener) => listener());
      },
    });
    watchdog = setInterval(checkHealth, 500);
  }

  const isRetainingAny = () => [...refCounts.values()].some((n) => n > 0);

  function checkHealth() {
    const t = now();
    // Browsers throttle timers in background tabs; silence there is expected, not a fault.
    if (typeof document !== 'undefined' && document.hidden) lastActivity = t;

    const down = status === 'reconnecting' || status === 'offline';
    const stale =
      (down && t - statusSince >= reconnectGrace) ||
      (isRetainingAny() && t - lastActivity >= staleAfter);

    if (stale !== health.stale || status !== health.status) {
      // asOf is captured only here, not per tick: it matters once prices go stale, and a
      // new snapshot every second would re-render every status subscriber for nothing.
      health = { status, stale, asOf: newestQuoteAt };
      statusListeners.forEach((listener) => listener());
    }
  }

  function applyQuotes(quotes: Quote[]) {
    lastActivity = now();
    for (const quote of quotes) {
      newestQuoteAt = Math.max(newestQuoteAt ?? 0, quote.timestamp);
      const previous = entries.get(quote.symbol);
      if (previous && quote.timestamp <= previous.quote.timestamp) continue;
      entries.set(quote.symbol, {
        quote,
        direction: previous
          ? directionOf(quote.price - previous.quote.price)
          : 'flat',
      });
      symbolListeners.get(quote.symbol)?.forEach((listener) => listener());
    }
  }

  function setStatus(next: ConnectionStatus) {
    if (next === status) return;
    status = next;
    statusSince = now();
    // A fresh connection gets a full silence window before it can be called stalled.
    if (next === 'live') lastActivity = now();
    checkHealth();
  }

  return {
    /** Where prices come from right now; changes notify status subscribers. */
    getSource: () => source,

    /** Declare that a component needs live updates for `symbol`. Returns a release function. */
    retain(symbol: string) {
      ensureStarted();
      // Re-retained during the grace period: the feed is still subscribed.
      const wasPendingRelease = pendingRelease.has(symbol);
      clearTimeout(pendingRelease.get(symbol));
      pendingRelease.delete(symbol);

      const count = refCounts.get(symbol) ?? 0;
      refCounts.set(symbol, count + 1);
      if (count === 0 && !wasPendingRelease) feed.subscribe([symbol]);

      let released = false;
      return () => {
        if (released) return;
        released = true;
        const remaining = (refCounts.get(symbol) ?? 1) - 1;
        refCounts.set(symbol, remaining);
        if (remaining > 0) return;

        pendingRelease.set(
          symbol,
          setTimeout(() => {
            pendingRelease.delete(symbol);
            if ((refCounts.get(symbol) ?? 0) > 0) return;
            refCounts.delete(symbol);
            feed.unsubscribe([symbol]);
            // Drop the cached quote: it would be stale by the time anyone needs it again.
            entries.delete(symbol);
          }, unsubscribeDelay),
        );
      };
    },

    subscribeSymbol(symbol: string, listener: Listener) {
      let listeners = symbolListeners.get(symbol);
      if (!listeners) {
        listeners = new Set();
        symbolListeners.set(symbol, listeners);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) symbolListeners.delete(symbol);
      };
    },

    getEntry(symbol: string): PriceEntry | undefined {
      return entries.get(symbol);
    },

    /** Entries for several symbols. Returns the same array until one of them changes. */
    getEntries(
      symbols: readonly string[],
    ): readonly (PriceEntry | undefined)[] {
      const key = symbols.join(',');
      const next = symbols.map((symbol) => entries.get(symbol));
      const previous = groupSnapshots.get(key);
      if (previous && previous.every((entry, i) => entry === next[i])) {
        return previous;
      }
      groupSnapshots.set(key, next);
      return next;
    },

    subscribeStatus(listener: Listener) {
      ensureStarted();
      statusListeners.add(listener);
      return () => {
        statusListeners.delete(listener);
      };
    },

    getStatus() {
      return status;
    },

    /** Status, staleness and "as of" time. Same object until status or staleness changes. */
    getHealth(): FeedHealth {
      return health;
    },

    destroy() {
      clearInterval(watchdog);
      pendingRelease.forEach((timer) => clearTimeout(timer));
      feed.stop();
    },
  };
}

export type PriceStore = ReturnType<typeof createPriceStore>;
