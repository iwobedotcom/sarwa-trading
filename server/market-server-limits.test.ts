import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import type { ServerMessage } from '@/app/lib/realtime/protocol';
import {
  startMarketServer,
  type MarketServer,
  type MarketServerOptions,
} from '@/server/market-server';

let server: MarketServer | undefined;
const sockets: WebSocket[] = [];

afterEach(async () => {
  sockets.splice(0).forEach((socket) => socket.terminate());
  await server?.close();
  server = undefined;
});

async function start(options: Partial<MarketServerOptions> = {}) {
  server = await startMarketServer({ port: 0, ...options });
  return server;
}

function connect(headers?: Record<string, string>) {
  const socket = new WebSocket(`ws://localhost:${server!.port}`, { headers });
  sockets.push(socket);
  return socket;
}

const opened = (socket: WebSocket) =>
  new Promise<void>((resolve, reject) => {
    socket.once('open', () => resolve());
    socket.once('error', reject);
  });

/** Resolves with the HTTP status of a refused handshake. */
const refused = (socket: WebSocket) =>
  new Promise<number>((resolve) => {
    socket.once('unexpected-response', (_req, res) =>
      resolve(res.statusCode ?? 0),
    );
    socket.once('error', () => {});
  });

const closed = (socket: WebSocket) =>
  new Promise<number>((resolve) =>
    socket.once('close', (code) => resolve(code)),
  );

const messages = (socket: WebSocket) => {
  const received: ServerMessage[] = [];
  socket.on('message', (raw) => received.push(JSON.parse(raw.toString())));
  return received;
};

describe('market server limits', () => {
  it('answers GET /health with live stats', async () => {
    await start();
    const socket = connect();
    await opened(socket);
    socket.send(
      JSON.stringify({ type: 'subscribe', symbols: ['AAPL', 'MSFT'] }),
    );
    await new Promise((resolve) => setTimeout(resolve, 1_200));

    const res = await fetch(`http://localhost:${server!.port}/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const body = await res.json();
    expect(body).toMatchObject({ status: 'ok', clients: 1, subscriptions: 2 });
    expect(body.lastTickAt).toEqual(expect.any(Number));
  });

  it('tells plain HTTP requests to upgrade', async () => {
    await start();
    const res = await fetch(`http://localhost:${server!.port}/`);
    expect(res.status).toBe(426);
  });

  it('refuses connections beyond the client limit with 503', async () => {
    await start({ limits: { maxClients: 1 } });
    await opened(connect());
    expect(await refused(connect())).toBe(503);
  });

  it('refuses browser origins that are not allowed, but not header-less clients', async () => {
    await start({ allowedOrigins: ['https://trading.example.com'] });
    expect(await refused(connect({ origin: 'https://evil.example' }))).toBe(
      403,
    );
    await opened(connect({ origin: 'https://trading.example.com' }));
    await opened(connect());
  });

  it('caps the symbols one connection can follow', async () => {
    await start({ limits: { maxSymbolsPerClient: 2 } });
    const socket = connect();
    await opened(socket);
    const received = messages(socket);
    socket.send(
      JSON.stringify({ type: 'subscribe', symbols: ['AAPL', 'MSFT', 'NVDA'] }),
    );
    await new Promise((resolve) => setTimeout(resolve, 200));

    const snapshot = received.find((m) => m.type === 'snapshot');
    expect(
      snapshot?.type === 'snapshot' && snapshot.quotes.map((q) => q.symbol),
    ).toEqual(['AAPL', 'MSFT']);
    expect(received).toContainEqual({
      type: 'error',
      message: 'Subscription limit of 2 symbols reached; not subscribed: NVDA',
    });
    expect(server!.health().subscriptions).toBe(2);
  });

  it('closes connections that flood it with messages', async () => {
    await start({ limits: { maxMessagesPerWindow: 5, rateWindowMs: 10_000 } });
    const socket = connect();
    await opened(socket);
    const code = closed(socket);
    for (let i = 0; i < 6; i++) {
      socket.send(JSON.stringify({ type: 'unsubscribe', symbols: ['AAPL'] }));
    }
    expect(await code).toBe(1008);
    expect(server!.health().droppedClients).toBe(1);
  });

  it('survives an oversized message instead of crashing', async () => {
    await start();
    const bad = connect();
    await opened(bad);
    const code = closed(bad);
    bad.send('x'.repeat(10 * 1024));
    expect(await code).toBe(1009); // "message too big"

    // The server is still up and serving others.
    const good = connect();
    await opened(good);
    expect(server!.health().status).toBe('ok');
  });

  it('closes clients cleanly on shutdown so they reconnect at once', async () => {
    const running = await start();
    const socket = connect();
    await opened(socket);
    const code = closed(socket);
    await running.close();
    server = undefined;
    expect(await code).toBe(1001);
  });
});
