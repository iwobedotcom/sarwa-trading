import type { ConnectionStatus, Quote } from '@/app/lib/definitions';

/** Where prices come from right now. `fallback` is the in-browser engine standing in
 * for a feed server it can't reach. */
export type FeedSource = 'websocket' | 'simulated' | 'fallback';

export type FeedHandlers = {
  onQuotes: (quotes: Quote[]) => void;
  onStatus: (status: ConnectionStatus) => void;
  /** Called when a feed switches source mid-session; see `createFallbackFeed`. */
  onSource?: (source: FeedSource) => void;
};

/**
 * A source of live quotes. The UI only ever talks to this interface, so the mock socket
 * server, the in-browser simulation or a real market-data provider are interchangeable.
 */
export interface PriceFeed {
  readonly kind: 'websocket' | 'simulated';
  start(handlers: FeedHandlers): void;
  stop(): void;
  /** Idempotent: symbols already subscribed are ignored. */
  subscribe(symbols: string[]): void;
  unsubscribe(symbols: string[]): void;
}
