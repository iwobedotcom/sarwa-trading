import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Quote } from '@/app/lib/definitions';
import type { FeedHandlers, PriceFeed } from '@/app/lib/realtime/price-feed';
import { createPriceStore } from '@/app/lib/realtime/price-store';

function createFakeFeed() {
  let handlers: FeedHandlers | null = null;
  const feed = {
    kind: 'simulated' as const,
    start: vi.fn((next: FeedHandlers) => {
      handlers = next;
    }),
    stop: vi.fn(),
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  } satisfies PriceFeed;
  return {
    feed,
    emit: (...quotes: Quote[]) => handlers?.onQuotes(quotes),
    setStatus: (status: Parameters<FeedHandlers['onStatus']>[0]) =>
      handlers?.onStatus(status),
    setSource: (source: Parameters<NonNullable<FeedHandlers['onSource']>>[0]) =>
      handlers?.onSource?.(source),
  };
}

const quote = (symbol: string, price: number, timestamp: number): Quote => ({
  symbol,
  price,
  change: 0,
  changePercent: 0,
  timestamp,
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('price store', () => {
  it('subscribes the feed once per symbol, however many components retain it', () => {
    const { feed } = createFakeFeed();
    const store = createPriceStore(feed);

    store.retain('AAPL');
    store.retain('AAPL');
    store.retain('MSFT');

    expect(feed.start).toHaveBeenCalledOnce();
    expect(feed.subscribe.mock.calls).toEqual([[['AAPL']], [['MSFT']]]);
  });

  it('unsubscribes only after the last release and a grace period', () => {
    const { feed } = createFakeFeed();
    const store = createPriceStore(feed, { unsubscribeDelay: 1_000 });

    const releaseA = store.retain('AAPL');
    const releaseB = store.retain('AAPL');
    releaseA();
    releaseA(); // double release is harmless
    vi.advanceTimersByTime(5_000);
    expect(feed.unsubscribe).not.toHaveBeenCalled();

    releaseB();
    vi.advanceTimersByTime(999);
    expect(feed.unsubscribe).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(feed.unsubscribe).toHaveBeenCalledWith(['AAPL']);
  });

  it('keeps the subscription when a symbol is re-retained during the grace period', () => {
    const { feed } = createFakeFeed();
    const store = createPriceStore(feed, { unsubscribeDelay: 1_000 });

    store.retain('AAPL')();
    vi.advanceTimersByTime(500);
    store.retain('AAPL'); // e.g. navigating to another page that shows AAPL
    vi.advanceTimersByTime(5_000);

    expect(feed.unsubscribe).not.toHaveBeenCalled();
    expect(feed.subscribe).toHaveBeenCalledOnce();
  });

  it('notifies only listeners of the symbol that ticked, with the move direction', () => {
    const { feed, emit } = createFakeFeed();
    const store = createPriceStore(feed);
    const aaplListener = vi.fn();
    const msftListener = vi.fn();
    store.subscribeSymbol('AAPL', aaplListener);
    store.subscribeSymbol('MSFT', msftListener);
    store.retain('AAPL');

    emit(quote('AAPL', 100, 1_000));
    emit(quote('AAPL', 101, 2_000));
    expect(store.getEntry('AAPL')).toEqual({
      quote: quote('AAPL', 101, 2_000),
      direction: 'up',
    });
    emit(quote('AAPL', 99.5, 3_000));
    expect(store.getEntry('AAPL')?.direction).toBe('down');

    expect(aaplListener).toHaveBeenCalledTimes(3);
    expect(msftListener).not.toHaveBeenCalled();
  });

  it('ignores out-of-order quotes and keeps entries immutable', () => {
    const { feed, emit } = createFakeFeed();
    const store = createPriceStore(feed);
    store.retain('AAPL');

    emit(quote('AAPL', 100, 2_000));
    const first = store.getEntry('AAPL');
    emit(quote('AAPL', 50, 1_000));
    expect(store.getEntry('AAPL')).toBe(first);

    emit(quote('AAPL', 100.5, 3_000));
    expect(store.getEntry('AAPL')).not.toBe(first);
  });

  it('drops cached quotes once a symbol is fully released, so they never go stale', () => {
    const { feed, emit } = createFakeFeed();
    const store = createPriceStore(feed, { unsubscribeDelay: 1_000 });
    const release = store.retain('AAPL');
    emit(quote('AAPL', 100, 1_000));

    release();
    vi.advanceTimersByTime(1_000);
    expect(store.getEntry('AAPL')).toBeUndefined();
  });

  it('returns the same entries array for a group until one of its symbols changes', () => {
    const { feed, emit } = createFakeFeed();
    const store = createPriceStore(feed);
    store.retain('AAPL');
    store.retain('MSFT');
    emit(quote('AAPL', 100, 1_000), quote('MSFT', 400, 1_000));

    const first = store.getEntries(['AAPL', 'MSFT']);
    expect(store.getEntries(['AAPL', 'MSFT'])).toBe(first);

    emit(quote('KO', 60, 2_000)); // unrelated symbol
    expect(store.getEntries(['AAPL', 'MSFT'])).toBe(first);

    emit(quote('MSFT', 401, 2_000));
    const second = store.getEntries(['AAPL', 'MSFT']);
    expect(second).not.toBe(first);
    expect(second[1]?.quote.price).toBe(401);
  });

  it('tracks connection status and notifies status listeners on change only', () => {
    const { feed, setStatus } = createFakeFeed();
    const store = createPriceStore(feed);
    const listener = vi.fn();
    store.subscribeStatus(listener);

    expect(store.getStatus()).toBe('connecting');
    setStatus('live');
    setStatus('live');
    setStatus('reconnecting');

    expect(store.getStatus()).toBe('reconnecting');
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('feed health', () => {
  function setup() {
    const fake = createFakeFeed();
    const store = createPriceStore(fake.feed, {
      staleAfter: 5_000,
      reconnectGrace: 1_500,
    });
    const listener = vi.fn();
    store.subscribeStatus(listener);
    store.retain('AAPL');
    fake.setStatus('live');
    return { ...fake, store, listener };
  }

  it('stays fresh while quotes keep arriving', () => {
    const { store, emit } = setup();
    for (let t = 1; t <= 10; t++) {
      vi.advanceTimersByTime(1_000);
      emit(quote('AAPL', 100 + t, Date.now()));
    }
    expect(store.getHealth()).toMatchObject({ status: 'live', stale: false });
  });

  it('ignores a reconnect that recovers within the grace period', () => {
    const { store, setStatus, listener } = setup();
    listener.mockClear();
    setStatus('reconnecting');
    vi.advanceTimersByTime(1_000);
    expect(store.getHealth().stale).toBe(false);
    setStatus('live');
    vi.advanceTimersByTime(1_000);
    expect(store.getHealth()).toMatchObject({ status: 'live', stale: false });
  });

  it('goes stale when the connection stays down, keeping the last quote time', () => {
    const { store, emit, setStatus } = setup();
    emit(quote('AAPL', 101, 42_000));
    setStatus('reconnecting');
    vi.advanceTimersByTime(1_500);
    expect(store.getHealth()).toEqual({
      status: 'reconnecting',
      stale: true,
      asOf: 42_000,
    });

    setStatus('live');
    expect(store.getHealth().stale).toBe(false);
  });

  it('detects a silent stall even when the socket reports live', () => {
    const { store, emit } = setup();
    emit(quote('AAPL', 101, Date.now()));
    vi.advanceTimersByTime(4_500);
    expect(store.getHealth().stale).toBe(false);
    vi.advanceTimersByTime(1_000);
    expect(store.getHealth()).toMatchObject({ status: 'live', stale: true });

    emit(quote('AAPL', 102, Date.now()));
    vi.advanceTimersByTime(500);
    expect(store.getHealth().stale).toBe(false);
  });

  it('does not flag silence when nothing is subscribed', () => {
    const fake = createFakeFeed();
    const store = createPriceStore(fake.feed, { unsubscribeDelay: 0 });
    store.subscribeStatus(() => {});
    fake.setStatus('live');
    vi.advanceTimersByTime(60_000);
    expect(store.getHealth().stale).toBe(false);
  });

  it('keeps the same snapshot between changes', () => {
    const { store, emit } = setup();
    const before = store.getHealth();
    emit(quote('AAPL', 101, Date.now()));
    vi.advanceTimersByTime(1_000);
    expect(store.getHealth()).toBe(before);
  });

  it('reports which source is live and tells status subscribers when it changes', () => {
    const { feed, setSource } = createFakeFeed();
    const store = createPriceStore(feed);
    const listener = vi.fn();
    store.subscribeStatus(listener);
    store.retain('AAPL');
    expect(store.getSource()).toBe('simulated');

    setSource('fallback');
    expect(store.getSource()).toBe('fallback');
    expect(listener).toHaveBeenCalled();
  });
});
