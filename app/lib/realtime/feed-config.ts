import type { PriceFeed } from '@/app/lib/realtime/price-feed';
import { createSimulatedFeed } from '@/app/lib/realtime/simulated-feed';
import { createWebSocketFeed } from '@/app/lib/realtime/websocket-feed';

/** Where `pnpm dev` and `pnpm start` run the mock market feed server. */
const LOCAL_FEED_PORT = 4001;

/**
 * Picks the live price source from `NEXT_PUBLIC_MARKET_FEED_URL`:
 * - a `ws://` or `wss://` URL connects to that market feed server;
 * - `simulated` runs the engine in the browser (for hosts that can't run a socket server);
 * - unset: the feed server that `pnpm dev` and `pnpm start` run next to the app.
 *
 * Hosts that run only the Next.js app (Vercel, say) set `simulated` or a `wss://` URL.
 */
export function createDefaultFeed(): PriceFeed {
  const configured = process.env.NEXT_PUBLIC_MARKET_FEED_URL?.trim();

  if (configured === 'simulated') return createSimulatedFeed();
  if (configured) return createWebSocketFeed(configured);

  // Same host the page came from, so it also works when opened from a phone on the LAN.
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return createWebSocketFeed(
    `${protocol}://${window.location.hostname}:${LOCAL_FEED_PORT}`,
  );
}
