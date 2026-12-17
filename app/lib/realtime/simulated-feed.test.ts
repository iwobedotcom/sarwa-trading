import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Quote } from '@/app/lib/definitions';
import { quoteAt } from '@/app/lib/market/engine';
import { getInstrument } from '@/app/lib/market/instruments';
import { createSimulatedFeed } from '@/app/lib/realtime/simulated-feed';

const START = Date.UTC(2026, 11, 17, 12, 0, 0, 400);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);
});
afterEach(() => vi.useRealTimers());

describe('simulated feed', () => {
  it('is live immediately and emits a snapshot that matches the engine', () => {
    const quotes: Quote[] = [];
    const onStatus = vi.fn();
    const feed = createSimulatedFeed();
    feed.start({ onStatus, onQuotes: (batch) => quotes.push(...batch) });
    feed.subscribe(['AAPL', 'NOPE']);

    expect(onStatus).toHaveBeenCalledWith('live');
    expect(quotes).toEqual([quoteAt(getInstrument('AAPL')!, START)]);
    feed.stop();
  });

  it('ticks on whole seconds for subscribed symbols only', () => {
    const batches: Quote[][] = [];
    const feed = createSimulatedFeed();
    feed.start({
      onStatus: () => {},
      onQuotes: (batch) => batches.push(batch),
    });
    feed.subscribe(['AAPL', 'MSFT', 'NVDA', 'TSLA']);
    batches.length = 0;

    vi.advanceTimersByTime(10_000);

    expect(batches.length).toBeGreaterThanOrEqual(9);
    for (const batch of batches) {
      for (const quote of batch) {
        expect(quote.timestamp % 1_000).toBe(0);
        expect(['AAPL', 'MSFT', 'NVDA', 'TSLA']).toContain(quote.symbol);
      }
    }

    feed.unsubscribe(['AAPL', 'MSFT', 'NVDA', 'TSLA']);
    batches.length = 0;
    vi.advanceTimersByTime(3_000);
    expect(batches).toEqual([]);
    feed.stop();
  });
});
