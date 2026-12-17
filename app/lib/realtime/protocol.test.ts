import { describe, expect, it } from 'vitest';
import {
  clientMessageSchema,
  MAX_SYMBOLS_PER_MESSAGE,
} from '@/app/lib/realtime/protocol';

describe('clientMessageSchema', () => {
  it('accepts subscribe and unsubscribe, normalising symbols', () => {
    expect(
      clientMessageSchema.parse({ type: 'subscribe', symbols: [' aapl '] }),
    ).toEqual({ type: 'subscribe', symbols: ['AAPL'] });
    expect(
      clientMessageSchema.safeParse({ type: 'unsubscribe', symbols: ['MSFT'] })
        .success,
    ).toBe(true);
  });

  it.each([
    ['an unknown type', { type: 'trade', symbols: ['AAPL'] }],
    ['no symbols', { type: 'subscribe', symbols: [] }],
    ['a non-string symbol', { type: 'subscribe', symbols: [42] }],
    ['an over-long symbol', { type: 'subscribe', symbols: ['X'.repeat(21)] }],
    [
      'too many symbols',
      {
        type: 'subscribe',
        symbols: Array.from({ length: MAX_SYMBOLS_PER_MESSAGE + 1 }, () => 'A'),
      },
    ],
  ])('rejects %s', (_, message) => {
    expect(clientMessageSchema.safeParse(message).success).toBe(false);
  });
});
