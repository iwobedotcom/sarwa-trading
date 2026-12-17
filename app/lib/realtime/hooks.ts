'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { ConnectionStatus, Quote } from '@/app/lib/definitions';
import { createDefaultFeed } from '@/app/lib/realtime/feed-config';
import {
  createPriceStore,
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

  if (live && (!initial || live.quote.timestamp >= initial.timestamp))
    return live;
  return initial ? { quote: initial, direction: 'flat' } : undefined;
}

export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(
    (listener) => getStore().subscribeStatus(listener),
    () => getStore().getStatus(),
    () => 'connecting',
  );
}

export function useFeedKind() {
  return useSyncExternalStore(
    noop,
    () => getStore().feedKind,
    () => null,
  );
}
