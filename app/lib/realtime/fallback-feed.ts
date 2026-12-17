import type { FeedHandlers, PriceFeed } from '@/app/lib/realtime/price-feed';

/**
 * Prefers `primary` (the feed server) and stands `backup` (the in-browser engine) in for
 * it while it can't connect: at first load after `fallbackAfter`, or once a live
 * connection has been down that long. The primary keeps retrying the whole time, and
 * takes over again as soon as it is live.
 *
 * This only works because prices are simulated: the engine is deterministic, so both
 * sources give the same price for the same moment and the switch is invisible. With real
 * market data there is nothing honest to fall back to; the stale-price banner is the
 * right behaviour then, and this wrapper should go.
 *
 * Offline is passed through, not covered: showing moving prices to someone with no
 * network would hide that they are cut off.
 */
export function createFallbackFeed(
  primary: PriceFeed,
  backup: PriceFeed,
  { fallbackAfter = 4_000 }: { fallbackAfter?: number } = {},
): PriceFeed {
  let handlers: FeedHandlers | null = null;
  let usingBackup = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const disarm = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  function startBackup() {
    timer = undefined;
    if (usingBackup || !handlers) return;
    usingBackup = true;
    handlers.onSource?.('fallback');
    backup.start({
      onQuotes: (quotes) => {
        if (usingBackup) handlers?.onQuotes(quotes);
      },
      onStatus: (status) => {
        if (usingBackup) handlers?.onStatus(status);
      },
    });
  }

  function stopBackup() {
    if (!usingBackup) return;
    usingBackup = false;
    backup.stop();
    handlers?.onSource?.(primary.kind);
  }

  const primaryHandlers: FeedHandlers = {
    onQuotes: (quotes) => handlers?.onQuotes(quotes),
    onStatus: (status) => {
      if (status === 'live' || status === 'offline') {
        disarm();
        stopBackup();
        handlers?.onStatus(status);
        return;
      }
      // Connecting or reconnecting: the backup, if running, is still live.
      if (usingBackup) return;
      handlers?.onStatus(status);
      timer ??= setTimeout(startBackup, fallbackAfter);
    },
  };

  return {
    kind: primary.kind,

    start(nextHandlers) {
      handlers = nextHandlers;
      primary.start(primaryHandlers);
    },

    stop() {
      disarm();
      if (usingBackup) {
        usingBackup = false;
        backup.stop();
      }
      primary.stop();
      handlers = null;
    },

    // Both feeds track every symbol, so either can take over without a gap.
    subscribe(symbols) {
      primary.subscribe(symbols);
      backup.subscribe(symbols);
    },

    unsubscribe(symbols) {
      primary.unsubscribe(symbols);
      backup.unsubscribe(symbols);
    },
  };
}
