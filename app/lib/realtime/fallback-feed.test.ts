import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConnectionStatus, Quote } from '@/app/lib/definitions';
import { createFallbackFeed } from '@/app/lib/realtime/fallback-feed';
import type {
  FeedHandlers,
  FeedSource,
  PriceFeed,
} from '@/app/lib/realtime/price-feed';

/** A feed the test drives by hand. */
function fakeFeed(kind: PriceFeed['kind']) {
  let handlers: FeedHandlers | null = null;
  const symbols = new Set<string>();
  return {
    kind,
    symbols,
    get running() {
      return handlers !== null;
    },
    start: vi.fn((next: FeedHandlers) => {
      handlers = next;
    }),
    stop: vi.fn(() => {
      handlers = null;
    }),
    subscribe: vi.fn((list: string[]) => list.forEach((s) => symbols.add(s))),
    unsubscribe: vi.fn((list: string[]) =>
      list.forEach((s) => symbols.delete(s)),
    ),
    status: (status: ConnectionStatus) => handlers?.onStatus(status),
    quote: (symbol: string) =>
      handlers?.onQuotes([{ symbol } as unknown as Quote]),
  } satisfies PriceFeed & Record<string, unknown>;
}

function setup() {
  const socket = fakeFeed('websocket');
  const engine = fakeFeed('simulated');
  const feed = createFallbackFeed(socket, engine, { fallbackAfter: 4_000 });
  const statuses: ConnectionStatus[] = [];
  const sources: FeedSource[] = [];
  const quotes: string[] = [];
  feed.start({
    onStatus: (s) => statuses.push(s),
    onSource: (s) => sources.push(s),
    onQuotes: (batch) => quotes.push(...batch.map((q) => q.symbol)),
  });
  return { socket, engine, feed, statuses, sources, quotes };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('fallback feed', () => {
  it('uses the socket alone when it connects in time', () => {
    const { socket, engine, statuses, sources } = setup();
    socket.status('connecting');
    vi.advanceTimersByTime(3_000);
    socket.status('live');
    vi.advanceTimersByTime(10_000);

    expect(engine.start).not.toHaveBeenCalled();
    expect(statuses).toEqual(['connecting', 'live']);
    expect(sources).toEqual([]);
  });

  it('stands the engine in when the socket cannot connect, then hands back', () => {
    const { socket, engine, feed, statuses, sources, quotes } = setup();
    feed.subscribe(['AAPL']);
    socket.status('connecting');
    vi.advanceTimersByTime(4_000);

    expect(engine.running).toBe(true);
    expect(engine.symbols).toEqual(new Set(['AAPL']));
    expect(sources).toEqual(['fallback']);
    engine.status('live');
    engine.quote('AAPL');

    // Retries while covered don't reach the page: prices are still live.
    socket.status('reconnecting');
    expect(statuses).toEqual(['connecting', 'live']);

    socket.status('live');
    expect(engine.stop).toHaveBeenCalled();
    expect(sources).toEqual(['fallback', 'websocket']);
    engine.quote('AAPL'); // a late tick from the stopped engine is ignored
    socket.quote('AAPL');
    expect(quotes).toEqual(['AAPL', 'AAPL']);
  });

  it('covers a live connection that drops for longer than the grace period', () => {
    const { socket, engine } = setup();
    socket.status('live');
    socket.status('reconnecting');
    vi.advanceTimersByTime(3_999);
    expect(engine.start).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(engine.start).toHaveBeenCalledOnce();
  });

  it('does not cover a short reconnect', () => {
    const { socket, engine } = setup();
    socket.status('live');
    socket.status('reconnecting');
    vi.advanceTimersByTime(1_000);
    socket.status('live');
    vi.advanceTimersByTime(10_000);
    expect(engine.start).not.toHaveBeenCalled();
  });

  it('passes offline through instead of simulating prices', () => {
    const { socket, engine, statuses } = setup();
    socket.status('connecting');
    vi.advanceTimersByTime(4_000);
    expect(engine.running).toBe(true);

    socket.status('offline');
    expect(engine.running).toBe(false);
    expect(statuses.at(-1)).toBe('offline');
    vi.advanceTimersByTime(10_000);
    expect(engine.running).toBe(false);
  });

  it('stops both feeds and any pending switch', () => {
    const { socket, engine, feed } = setup();
    socket.status('connecting');
    feed.stop();
    vi.advanceTimersByTime(10_000);
    expect(socket.stop).toHaveBeenCalled();
    expect(engine.start).not.toHaveBeenCalled();
  });
});
