import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ConnectionStatus, Quote } from '@/app/lib/definitions';
import type { PriceFeed } from '@/app/lib/realtime/price-feed';
import { createWebSocketFeed } from '@/app/lib/realtime/websocket-feed';
import { startMarketServer, type MarketServer } from '@/server/market-server';

// Runs against the real market server, using Node's built-in WebSocket client.
let server: MarketServer | undefined;
let feed: PriceFeed | undefined;

afterEach(async () => {
  feed?.stop();
  await server?.close();
  server = feed = undefined;
});

function startFeed(url: string) {
  const statuses: ConnectionStatus[] = [];
  const quotes: Quote[] = [];
  feed = createWebSocketFeed(url, { baseDelay: 20, maxDelay: 100 });
  feed.start({
    onStatus: (status) => statuses.push(status),
    onQuotes: (batch) => quotes.push(...batch),
  });
  return { feed, statuses, quotes };
}

describe('websocket feed', () => {
  it('connects, subscribes and receives a snapshot', async () => {
    server = await startMarketServer({ port: 0 });
    const { feed, statuses, quotes } = startFeed(
      `ws://localhost:${server.port}`,
    );
    feed.subscribe(['AAPL', 'KO']);

    await vi.waitFor(() =>
      expect(quotes.map((q) => q.symbol)).toEqual(
        expect.arrayContaining(['AAPL', 'KO']),
      ),
    );
    expect(statuses).toEqual(['connecting', 'live']);
  });

  it('reconnects with backoff and re-subscribes after the server restarts', async () => {
    server = await startMarketServer({ port: 0 });
    const port = server.port;
    const { feed, statuses, quotes } = startFeed(`ws://localhost:${port}`);
    feed.subscribe(['NVDA']);
    await vi.waitFor(() => expect(quotes.length).toBeGreaterThan(0));

    await server.close();
    await vi.waitFor(() => expect(statuses).toContain('reconnecting'));

    quotes.length = 0;
    server = await startMarketServer({ port });
    await vi.waitFor(() => expect(statuses.at(-1)).toBe('live'), {
      timeout: 3_000,
    });
    await vi.waitFor(() =>
      expect(quotes.some((q) => q.symbol === 'NVDA')).toBe(true),
    );
  });

  it('stops reconnecting once stopped', async () => {
    server = await startMarketServer({ port: 0 });
    const { feed, statuses } = startFeed(`ws://localhost:${server.port}`);
    await vi.waitFor(() => expect(statuses.at(-1)).toBe('live'));

    feed.stop();
    await server.close();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(statuses).toEqual(['connecting', 'live']);
  });
});
