import type { PriceFeed } from '@/app/lib/realtime/price-feed';
import { createSimulatedFeed } from '@/app/lib/realtime/simulated-feed';
import { createWebSocketFeed } from '@/app/lib/realtime/websocket-feed';

const DEV_FEED_PORT = 4001;

/**
 * Picks the live price source from `NEXT_PUBLIC_MARKET_FEED_URL`:
 * - a `ws://` or `wss://` URL connects to that market feed server;
 * - `simulated` runs the engine in the browser (for hosts that can't run a socket server);
 * - unset: the local feed server in development, the in-browser simulation otherwise.
 */
export function createDefaultFeed(): PriceFeed {
  const configured = process.env.NEXT_PUBLIC_MARKET_FEED_URL?.trim();

  if (configured === 'simulated') return createSimulatedFeed();
  if (configured) return createWebSocketFeed(configured);

  if (process.env.NODE_ENV === 'development') {
    // Same host the page came from, so it also works when opened from a phone on the LAN.
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    return createWebSocketFeed(
      `${protocol}://${window.location.hostname}:${DEV_FEED_PORT}`,
    );
  }
  return createSimulatedFeed();
}
