import {
  alignToTick,
  quoteAt,
  TICK_INTERVAL,
  tradesAt,
} from '@/app/lib/market/engine';
import { getInstrument } from '@/app/lib/market/instruments';
import type { FeedHandlers, PriceFeed } from '@/app/lib/realtime/price-feed';

/**
 * Runs the same deterministic engine as the socket server, in the browser. Used where a
 * socket server can't run (e.g. serverless hosting); prices match the server exactly.
 */
export function createSimulatedFeed({
  now = Date.now,
}: { now?: () => number } = {}): PriceFeed {
  const symbols = new Set<string>();
  let handlers: FeedHandlers | null = null;
  let firstTick: ReturnType<typeof setTimeout> | undefined;
  let interval: ReturnType<typeof setInterval> | undefined;

  const tick = () => {
    const tickTime = alignToTick(now());
    const quotes = [...symbols].flatMap((symbol) => {
      const instrument = getInstrument(symbol);
      return instrument && tradesAt(instrument, tickTime)
        ? [quoteAt(instrument, tickTime)]
        : [];
    });
    if (quotes.length > 0) handlers?.onQuotes(quotes);
  };

  return {
    kind: 'simulated',

    start(nextHandlers) {
      handlers = nextHandlers;
      handlers.onStatus('live');
      firstTick = setTimeout(
        () => {
          tick();
          interval = setInterval(tick, TICK_INTERVAL);
        },
        TICK_INTERVAL - (now() % TICK_INTERVAL),
      );
    },

    stop() {
      clearTimeout(firstTick);
      clearInterval(interval);
      handlers = null;
    },

    subscribe(requested) {
      const fresh = requested.filter(
        (symbol) => !symbols.has(symbol) && getInstrument(symbol),
      );
      fresh.forEach((symbol) => symbols.add(symbol));
      if (fresh.length > 0 && handlers) {
        const time = now();
        handlers.onQuotes(
          fresh.map((symbol) => quoteAt(getInstrument(symbol)!, time)),
        );
      }
    },

    unsubscribe(requested) {
      requested.forEach((symbol) => symbols.delete(symbol));
    },
  };
}
