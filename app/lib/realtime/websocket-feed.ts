import {
  MAX_SYMBOLS_PER_MESSAGE,
  type ClientMessage,
  type ServerMessage,
} from '@/app/lib/realtime/protocol';
import type { FeedHandlers, PriceFeed } from '@/app/lib/realtime/price-feed';

type Options = {
  /** First reconnect delay; doubles on each failure up to `maxDelay`. */
  baseDelay?: number;
  maxDelay?: number;
  /** How long subscription changes are collected before being sent together. */
  batchWindow?: number;
};

function isServerMessage(value: unknown): value is ServerMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    (value.type === 'snapshot' ||
      value.type === 'ticks' ||
      value.type === 'error')
  );
}

/**
 * Feed backed by the market WebSocket server. Reconnects with exponential backoff and
 * jitter, re-subscribes after every reconnect, and waits for the browser to come back
 * online instead of retrying while offline.
 */
export function createWebSocketFeed(
  url: string,
  { baseDelay = 500, maxDelay = 15_000, batchWindow = 25 }: Options = {},
): PriceFeed {
  const symbols = new Set<string>();
  let handlers: FeedHandlers | null = null;
  let socket: WebSocket | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let stopped = true;

  const isOffline = () =>
    typeof navigator !== 'undefined' && navigator.onLine === false;

  const send = (message: ClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    }
  };

  /** The protocol caps symbols per message, so large sets go out in chunks. */
  const sendChunked = (type: ClientMessage['type'], list: string[]) => {
    for (let i = 0; i < list.length; i += MAX_SYMBOLS_PER_MESSAGE) {
      send({ type, symbols: list.slice(i, i + MAX_SYMBOLS_PER_MESSAGE) });
    }
  };

  // Changes are batched briefly: a page mounting (or leaving) dozens of live prices would
  // otherwise send one message per symbol and trip the server's rate limit.
  const pendingSubscribe = new Set<string>();
  const pendingUnsubscribe = new Set<string>();
  let flushTimer: ReturnType<typeof setTimeout> | undefined;

  function flush() {
    flushTimer = undefined;
    sendChunked('unsubscribe', [...pendingUnsubscribe]);
    sendChunked('subscribe', [...pendingSubscribe]);
    pendingUnsubscribe.clear();
    pendingSubscribe.clear();
  }

  const scheduleFlush = () => {
    flushTimer ??= setTimeout(flush, batchWindow);
  };

  function open() {
    clearTimeout(retryTimer);
    handlers?.onStatus(attempt === 0 ? 'connecting' : 'reconnecting');

    const ws = new WebSocket(url);
    socket = ws;

    ws.onopen = () => {
      attempt = 0;
      handlers?.onStatus('live');
      // Everything is (re)subscribed here, so nothing queued is still needed.
      clearTimeout(flushTimer);
      flushTimer = undefined;
      pendingSubscribe.clear();
      pendingUnsubscribe.clear();
      sendChunked('subscribe', [...symbols]);
    };

    ws.onmessage = (event) => {
      let message: unknown;
      try {
        message = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (!isServerMessage(message)) return;
      if (message.type === 'error') {
        console.warn(`[price-feed] ${message.message}`);
        return;
      }
      handlers?.onQuotes(message.quotes);
    };

    ws.onclose = () => {
      if (socket !== ws) return;
      socket = null;
      if (!stopped) scheduleReconnect();
    };
  }

  function scheduleReconnect() {
    if (isOffline()) {
      handlers?.onStatus('offline');
      return; // `online` event resumes.
    }
    handlers?.onStatus('reconnecting');
    const ceiling = Math.min(maxDelay, baseDelay * 2 ** attempt);
    attempt++;
    retryTimer = setTimeout(open, ceiling / 2 + (Math.random() * ceiling) / 2);
  }

  const handleOnline = () => {
    if (!stopped && !socket) {
      attempt = Math.max(attempt, 1);
      open();
    }
  };
  const handleOffline = () => {
    if (!stopped) socket?.close();
  };

  return {
    kind: 'websocket',

    start(nextHandlers) {
      handlers = nextHandlers;
      stopped = false;
      attempt = 0;
      if (typeof window !== 'undefined') {
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
      }
      open();
    },

    stop() {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(flushTimer);
      flushTimer = undefined;
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
      const current = socket;
      socket = null;
      current?.close();
      handlers = null;
    },

    subscribe(requested) {
      for (const symbol of requested) {
        if (symbols.has(symbol)) continue;
        symbols.add(symbol);
        // Re-subscribing before an unsubscribe went out simply cancels it.
        if (!pendingUnsubscribe.delete(symbol)) pendingSubscribe.add(symbol);
      }
      scheduleFlush();
    },

    unsubscribe(requested) {
      for (const symbol of requested) {
        if (!symbols.delete(symbol)) continue;
        if (!pendingSubscribe.delete(symbol)) pendingUnsubscribe.add(symbol);
      }
      scheduleFlush();
    },
  };
}
