import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { quoteAt } from '@/app/lib/market/engine';
import { getInstrument } from '@/app/lib/market/instruments';
import type { ServerMessage } from '@/app/lib/realtime/protocol';
import { startMarketServer, type MarketServer } from '@/server/market-server';

let server: MarketServer;
let socket: WebSocket;

beforeEach(async () => {
  server = await startMarketServer({ port: 0 });
  socket = new WebSocket(`ws://localhost:${server.port}`);
  await new Promise((resolve) => socket.once('open', resolve));
});

afterEach(async () => {
  socket.close();
  await server.close();
});

function nextMessage(
  predicate: (message: ServerMessage) => boolean = () => true,
): Promise<ServerMessage> {
  return new Promise((resolve) => {
    const onMessage = (raw: Buffer) => {
      const message = JSON.parse(raw.toString()) as ServerMessage;
      if (predicate(message)) {
        socket.off('message', onMessage);
        resolve(message);
      }
    };
    socket.on('message', onMessage);
  });
}

const send = (message: unknown) => socket.send(JSON.stringify(message));

describe('market server', () => {
  it('sends a snapshot that matches the engine straight after subscribing', async () => {
    const snapshot = nextMessage((m) => m.type === 'snapshot');
    send({ type: 'subscribe', symbols: ['AAPL', 'MSFT'] });

    const message = await snapshot;
    expect(message.type).toBe('snapshot');
    if (message.type !== 'snapshot') return;

    expect(message.quotes.map((q) => q.symbol)).toEqual(['AAPL', 'MSFT']);
    const aapl = message.quotes[0]!;
    expect(aapl).toEqual(quoteAt(getInstrument('AAPL')!, aapl.timestamp));
  });

  it('streams ticks only for subscribed symbols', async () => {
    send({ type: 'subscribe', symbols: ['NVDA', 'TSLA', 'AMD'] });
    const message = await nextMessage((m) => m.type === 'ticks');
    if (message.type !== 'ticks') throw new Error('expected ticks');

    expect(message.quotes.length).toBeGreaterThan(0);
    message.quotes.forEach((quote) =>
      expect(['NVDA', 'TSLA', 'AMD']).toContain(quote.symbol),
    );
  });

  it('reports unknown symbols and invalid messages', async () => {
    const unknown = nextMessage((m) => m.type === 'error');
    send({ type: 'subscribe', symbols: ['NOPE'] });
    expect(await unknown).toEqual({
      type: 'error',
      message: 'Unknown symbols: NOPE',
    });

    const invalid = nextMessage((m) => m.type === 'error');
    socket.send('not json');
    expect(await invalid).toEqual({ type: 'error', message: 'Invalid JSON.' });
  });

  it('stops sending ticks after unsubscribing', async () => {
    send({ type: 'subscribe', symbols: ['AAPL'] });
    await nextMessage((m) => m.type === 'snapshot');
    send({ type: 'unsubscribe', symbols: ['AAPL'] });

    const received: ServerMessage[] = [];
    socket.on('message', (raw) => received.push(JSON.parse(raw.toString())));
    await new Promise((resolve) => setTimeout(resolve, 2_200));
    expect(received).toEqual([]);
  });
});
