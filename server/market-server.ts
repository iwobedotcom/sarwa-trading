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

type Client = { socket: WebSocket; symbols: Set<string>; alive: boolean };

export type MarketServer = {
  port: number;
  close: () => Promise<void>;
};

export type MarketServerOptions = {
  port: number;
  /** Clock source; injectable so tests can control time. */
  now?: () => number;
  log?: (message: string) => void;
};

/**
 * Mock market-data server. Clients send `subscribe`/`unsubscribe` messages and receive a
 * snapshot followed by batched ticks once per second, aligned to whole seconds.
 */
export function startMarketServer({
  port,
  now = Date.now,
  log = () => {},
}: MarketServerOptions): Promise<MarketServer> {
  const clients = new Set<Client>();
  const wss = new WebSocketServer({ port, maxPayload: MAX_PAYLOAD_BYTES });

  const send = (client: Client, message: ServerMessage) => {
    if (client.socket.readyState === WebSocket.OPEN) {
      client.socket.send(JSON.stringify(message));
    }
  };

  wss.on('connection', (socket) => {
    const client: Client = { socket, symbols: new Set(), alive: true };
    clients.add(client);
    log(`client connected (${clients.size} total)`);

    socket.on('pong', () => {
      client.alive = true;
    });

    socket.on('message', (raw) => {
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
      const quotes = symbols.flatMap((symbol) => {
        const instrument = getInstrument(symbol);
        if (!instrument || client.symbols.has(symbol)) return [];
        client.symbols.add(symbol);
        return [quoteAt(instrument, time)];
      });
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
      const quotes = [...client.symbols]
        .map(quoteFor)
        .filter((quote): quote is Quote => quote !== null);
      if (quotes.length > 0) send(client, { type: 'ticks', quotes });
    }
  };

  let tickTimer: ReturnType<typeof setInterval> | undefined;
  const firstTick = setTimeout(
    () => {
      broadcastTick();
      tickTimer = setInterval(broadcastTick, TICK_INTERVAL);
    },
    TICK_INTERVAL - (now() % TICK_INTERVAL),
  );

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
    wss.once('error', reject);
    wss.once('listening', () => {
      const address = wss.address();
      resolve({
        port: address && typeof address === 'object' ? address.port : port,
        close: () =>
          new Promise<void>((done) => {
            clearTimeout(firstTick);
            clearInterval(tickTimer);
            clearInterval(heartbeat);
            for (const client of clients) client.socket.terminate();
            wss.close(() => done());
          }),
      });
    });
  });
}
