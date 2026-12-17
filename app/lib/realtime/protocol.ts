import { z } from 'zod';
import type { Quote } from '@/app/lib/definitions';

// Wire protocol between the market feed server and clients. Modelled on real market-data
// APIs: clients subscribe to symbols and receive a snapshot, then batched ticks.

export const MAX_SYMBOLS_PER_MESSAGE = 50;

const symbols = z
  .array(z.string().trim().toUpperCase().min(1).max(12))
  .min(1)
  .max(MAX_SYMBOLS_PER_MESSAGE);

export const clientMessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('subscribe'), symbols }),
  z.object({ type: z.literal('unsubscribe'), symbols }),
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;

export type ServerMessage =
  /** Current quotes for newly subscribed symbols, sent straight after `subscribe`. */
  | { type: 'snapshot'; quotes: Quote[] }
  /** Quotes that traded in the latest tick (not every symbol trades every tick). */
  | { type: 'ticks'; quotes: Quote[] }
  | { type: 'error'; message: string };
