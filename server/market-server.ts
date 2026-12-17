import { createServer, type IncomingMessage } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocket, WebSocketServer } from 'ws';
import type { Quote } from '@/app/lib/definitions';
import {
  alignToTick,
  quoteAt,
  TICK_INTERVAL,
  tradesAt,
} from '@/app/lib/market/engine';
import { getInstrument } from '@/app/lib/market/instruments';
import {
  clientMessageSchema,
  type ServerMessage,
} from '@/app/lib/realtime/protocol';

const HEARTBEAT_INTERVAL = 15_000;
const MAX_PAYLOAD_BYTES = 4 * 1024;
/** Close codes from RFC 6455. */
const CLOSE_GOING_AWAY = 1001;
const CLOSE_POLICY_VIOLATION = 1008;

type Client = {
  socket: WebSocket;
  symbols: Set<string>;
  alive: boolean;
  /** Messages received in the current rate-limit window. */
  messages: number;
  windowStart: number;
};

export type MarketServerLimits = {
  /** Concurrent connections; further upgrades get HTTP 503. */
  maxClients: number;
  /** Symbols one connection may follow at once. */
  maxSymbolsPerClient: number;
  /** Client messages allowed per window before the connection is closed. */
  maxMessagesPerWindow: number;
  rateWindowMs: number;
  /** Above this much unsent data a client is skipped for a tick (it gets the next one). */
  slowClientBytes: number;
  /** Above this much unsent data a client is disconnected; it will reconnect fresh. */
  maxBufferedBytes: number;
};

export const DEFAULT_LIMITS: MarketServerLimits = {
  maxClients: 1_000,
  maxSymbolsPerClient: 250,
  maxMessagesPerWindow: 30,
  rateWindowMs: 10_000,
  slowClientBytes: 64 * 1024,
  maxBufferedBytes: 1024 * 1024,
};

export type MarketServerHealth = {
  status: 'ok' | 'degraded';
  uptimeSeconds: number;
  clients: number;
  subscriptions: number;
  lastTickAt: number | null;
  /** Ticks not sent to a client because it had too much unsent data. */
  skippedTicks: number;
  /** Connections closed for breaking limits (rate, buffer). */
  droppedClients: number;
};

export type MarketServer = {
  port: number;
  health: () => MarketServerHealth;
  close: () => Promise<void>;
};

export type MarketServerOptions = {
  port: number;
  /** Clock source; injectable so tests can control time. */
  now?: () => number;
  log?: (message: string) => void;
  limits?: Partial<MarketServerLimits>;
  /**
   * Browser origins allowed to connect. Unset allows any. Requests without an Origin header
   * (non-browser clients) are always allowed: the check stops other websites from using
   * the feed through a visitor's browser, it is not authentication.
   */
  allowedOrigins?: readonly string[];
};

function rejectUpgrade(socket: Duplex, status: number, reason: string) {
  socket.end(
    `HTTP/1.1 ${status} ${reason}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`,
  );
}

/**
 * Mock market-data server. Clients send `subscribe`/`unsubscribe` messages and receive a
 * snapshot followed by batched ticks once per second, aligned to whole seconds.
 *
 * It runs on a plain HTTP server so it can also answer `GET /health` for load balancers
 * and uptime checks, and so connection limits and origin checks happen before the
 * WebSocket handshake rather than after.
 */
export function startMarketServer({
  port,
  now = Date.now,
  log = () => {},
  limits: limitOverrides,
  allowedOrigins,
}: MarketServerOptions): Promise<MarketServer> {
  const limits = { ...DEFAULT_LIMITS, ...limitOverrides };
  const clients = new Set<Client>();
  const startedAt = now();
  let lastTickAt: number | null = null;
  let skippedTicks = 0;
  let droppedClients = 0;

  const health = (): MarketServerHealth => {
    const t = now();
    // Ticks stop only if the event loop is blocked or the timer died: report it.
    const ticking =
      lastTickAt === null
        ? t - startedAt < 3 * TICK_INTERVAL
        : t - lastTickAt < 3 * TICK_INTERVAL;
    return {
      status: ticking ? 'ok' : 'degraded',
      uptimeSeconds: Math.round((t - startedAt) / 1000),
      clients: clients.size,
      subscriptions: [...clients].reduce((n, c) => n + c.symbols.size, 0),
      lastTickAt,
      skippedTicks,
      droppedClients,
    };
  };

  const http = createServer((req, res) => {
    if (req.method === 'GET' && req.url?.split('?')[0] === '/health') {
      const body = health();
      res.writeHead(body.status === 'ok' ? 200 : 503, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      });
      res.end(JSON.stringify(body));
      return;
    }
    res.writeHead(426, { 'content-type': 'text/plain', upgrade: 'websocket' });
    res.end(
      'This is a WebSocket market feed. Connect with a WebSocket client.',
    );
  });

  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_PAYLOAD_BYTES,
  });

  http.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    const origin = req.headers.origin;
    if (allowedOrigins && origin && !allowedOrigins.includes(origin)) {
      log(`rejected connection from origin ${origin}`);
      return rejectUpgrade(socket, 403, 'Forbidden');
    }
    if (clients.size >= limits.maxClients) {
      log('rejected connection: server full');
      return rejectUpgrade(socket, 503, 'Service Unavailable');
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws));
  });

  const send = (client: Client, message: ServerMessage) => {
    if (client.socket.readyState === WebSocket.OPEN) {
      client.socket.send(JSON.stringify(message));
    }
  };

  const drop = (client: Client, reason: string, { hard = false } = {}) => {
    droppedClients += 1;
    log(`dropping client: ${reason}`);
    // A backed-up socket can't drain a close frame either, so it is cut off outright.
    if (hard) client.socket.terminate();
    else client.socket.close(CLOSE_POLICY_VIOLATION, reason);
  };

  wss.on('connection', (socket: WebSocket) => {
    const client: Client = {
      socket,
      symbols: new Set(),
      alive: true,
      messages: 0,
      windowStart: now(),
    };
    clients.add(client);
    log(`client connected (${clients.size} total)`);

    // Without a listener, a socket error (e.g. an oversized frame) would crash the process.
    socket.on('error', (error) => {
      log(`client error: ${error.message}`);
    });

    socket.on('pong', () => {
      client.alive = true;
    });

    socket.on('message', (raw) => {
      const t = now();
      if (t - client.windowStart >= limits.rateWindowMs) {
        client.windowStart = t;
        client.messages = 0;
      }
      client.messages += 1;
      if (client.messages > limits.maxMessagesPerWindow) {
        send(client, { type: 'error', message: 'Too many messages.' });
        return drop(client, 'Too many messages');
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw.toString());
      } catch {
        return send(client, { type: 'error', message: 'Invalid JSON.' });
      }

      const result = clientMessageSchema.safeParse(parsed);
      if (!result.success) {
        return send(client, { type: 'error', message: 'Invalid message.' });
      }

      const { type, symbols } = result.data;
      if (type === 'unsubscribe') {
        symbols.forEach((symbol) => client.symbols.delete(symbol));
        return;
      }

      const unknown = symbols.filter((symbol) => !getInstrument(symbol));
      if (unknown.length > 0) {
        send(client, {
          type: 'error',
          message: `Unknown symbols: ${unknown.join(', ')}`,
        });
      }

      const time = now();
      const quotes: Quote[] = [];
      const overLimit: string[] = [];
      for (const symbol of symbols) {
        const instrument = getInstrument(symbol);
        if (!instrument || client.symbols.has(symbol)) continue;
        if (client.symbols.size >= limits.maxSymbolsPerClient) {
          overLimit.push(symbol);
          continue;
        }
        client.symbols.add(symbol);
        quotes.push(quoteAt(instrument, time));
      }
      if (overLimit.length > 0) {
        send(client, {
          type: 'error',
          message: `Subscription limit of ${limits.maxSymbolsPerClient} symbols reached; not subscribed: ${overLimit.join(', ')}`,
        });
      }
      if (quotes.length > 0) send(client, { type: 'snapshot', quotes });
    });

    socket.on('close', () => {
      clients.delete(client);
      log(`client disconnected (${clients.size} total)`);
    });
  });

  // One quote per symbol per tick, shared by every client subscribed to it.
  const broadcastTick = () => {
    const tickTime = alignToTick(now());
    // A timer that fires a hair early would otherwise resend the previous second.
    if (lastTickAt !== null && tickTime <= lastTickAt) return;
    lastTickAt = tickTime;

    const cache = new Map<string, Quote | null>();
    const quoteFor = (symbol: string) => {
      if (!cache.has(symbol)) {
        const instrument = getInstrument(symbol);
        cache.set(
          symbol,
          instrument && tradesAt(instrument, tickTime)
            ? quoteAt(instrument, tickTime)
            : null,
        );
      }
      return cache.get(symbol) ?? null;
    };

    for (const client of clients) {
      // Backpressure: quotes are latest-wins, so a client that can't keep up simply
      // misses intermediate ticks instead of making the server queue them in memory.
      const buffered = client.socket.bufferedAmount;
      if (buffered > limits.maxBufferedBytes) {
        drop(client, 'Too slow to keep up', { hard: true });
        continue;
      }
      if (buffered > limits.slowClientBytes) {
        skippedTicks += 1;
        continue;
      }
      const quotes = [...client.symbols]
        .map(quoteFor)
        .filter((quote): quote is Quote => quote !== null);
      if (quotes.length > 0) send(client, { type: 'ticks', quotes });
    }
  };

  // Re-aligned every tick (rather than setInterval) so ticks never drift off the second.
  let tickTimer: ReturnType<typeof setTimeout> | undefined;
  const scheduleTick = () => {
    tickTimer = setTimeout(
      () => {
        broadcastTick();
        scheduleTick();
      },
      TICK_INTERVAL - (now() % TICK_INTERVAL),
    );
  };
  scheduleTick();

  // Drop connections that stop answering pings (e.g. a laptop that went to sleep).
  const heartbeat = setInterval(() => {
    for (const client of clients) {
      if (!client.alive) {
        client.socket.terminate();
        continue;
      }
      client.alive = false;
      client.socket.ping();
    }
  }, HEARTBEAT_INTERVAL);

  return new Promise((resolve, reject) => {
    http.once('error', reject);
    http.listen(port, () => {
      const address = http.address();
      resolve({
        port: address && typeof address === 'object' ? address.port : port,
        health,
        close: () =>
          new Promise<void>((done) => {
            clearTimeout(tickTimer);
            clearInterval(heartbeat);
            // A clean close tells clients to reconnect (to the next instance) right away.
            for (const client of clients) {
              client.socket.close(CLOSE_GOING_AWAY, 'Server shutting down');
            }
            const force = setTimeout(() => {
              for (const client of clients) client.socket.terminate();
            }, 1_000);
            wss.close();
            http.closeAllConnections();
            http.close(() => {
              clearTimeout(force);
              done();
            });
          }),
      });
    });
  });
}
