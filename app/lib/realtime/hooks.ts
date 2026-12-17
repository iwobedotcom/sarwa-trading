'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { ConnectionStatus, Quote } from '@/app/lib/definitions';
import { createDefaultFeed } from '@/app/lib/realtime/feed-config';
import type { FeedSource } from '@/app/lib/realtime/price-feed';
import {
  createPriceStore,
  type FeedHealth,
  type PriceEntry,
  type PriceStore,
} from '@/app/lib/realtime/price-store';

// One store (and one socket) per browser tab, created on first use. Never on the server.
let store: PriceStore | null = null;
function getStore() {
  store ??= createPriceStore(createDefaultFeed());
  return store;
}

const noop = () => () => {};

/**
 * Live quote for `symbol`. `initial` is the server-rendered quote: it is shown during SSR
 * and hydration, then replaced by whichever of it and the live quote is newer.
 */
export function useQuote(
  symbol: string,
  initial?: Quote,
): PriceEntry | undefined {
  useEffect(() => getStore().retain(symbol), [symbol]);

  const live = useSyncExternalStore(
    typeof window === 'undefined'
      ? noop
      : (listener) => getStore().subscribeSymbol(symbol, listener),
    () => getStore().getEntry(symbol),
    () => undefined,
  );

  return newest(live, initial);
}

function newest(live: PriceEntry | undefined, initial: Quote | undefined) {
  if (live && (!initial || live.quote.timestamp >= initial.timestamp)) {
    return live;
  }
  return initial ? { quote: initial, direction: 'flat' as const } : undefined;
}

const EMPTY: readonly (PriceEntry | undefined)[] = [];

/**
 * Live quotes for several symbols (for aggregates such as market breadth or the ticker).
 * Pass a stable `initial` array of server-rendered quotes; the result follows its order.
 */
export function useQuotes(initial: readonly Quote[]): Quote[] {
  const symbols = initial.map((quote) => quote.symbol);
  const key = symbols.join(',');

  useEffect(() => {
    const releases = key.split(',').map((symbol) => getStore().retain(symbol));
    return () => releases.forEach((release) => release());
  }, [key]);

  const live = useSyncExternalStore(
    typeof window === 'undefined'
      ? noop
      : (listener) => {
          const unsubscribes = key
            .split(',')
            .map((symbol) => getStore().subscribeSymbol(symbol, listener));
          return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
        },
    () => getStore().getEntries(symbols),
    () => EMPTY,
  );

  return initial.map((quote, i) => newest(live[i], quote)!.quote);
}

export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(
    (listener) => getStore().subscribeStatus(listener),
    () => getStore().getStatus(),
    () => 'connecting',
  );
}

const SERVER_HEALTH: FeedHealth = {
  status: 'connecting',
  stale: false,
  asOf: null,
};

/** Connection status plus whether prices on screen are stale, and as of when. */
export function useFeedHealth(): FeedHealth {
  return useSyncExternalStore(
    (listener) => getStore().subscribeStatus(listener),
    () => getStore().getHealth(),
    () => SERVER_HEALTH,
  );
}

export function useFeedSource(): FeedSource | null {
  return useSyncExternalStore(
    (listener) => getStore().subscribeStatus(listener),
    () => getStore().getSource(),
    () => null,
  );
}
