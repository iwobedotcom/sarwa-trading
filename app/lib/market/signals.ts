import type {
  Instrument,
  MarketFacts,
  Quote,
  Signal,
} from '@/app/lib/definitions';
import { getCandles } from '@/app/lib/market/engine';

// Market signals: factual events derived from the same engine that drives prices and
// charts, so they always agree with what's on screen. Facts are computed once on the
// server from completed days; `deriveSignals` combines them with the latest quote and
// runs on both server and client, so a signal appears the moment a live price crosses.

export const BIG_MOVE_PERCENT = 2.5;
export const MIN_STREAK = 4;
export const HEAVY_VOLUME_RATIO = 1.5;
/** A cross must clear the average by this much, or a price hugging it flips all day. */
export const CROSS_MARGIN = 0.005;

const average = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / Math.max(values.length, 1);

export function computeFacts(instrument: Instrument, now: number): MarketFacts {
  // Daily candles for the past year; the last one is today's and still forming.
  const days = getCandles(instrument, '1Y', now).slice(0, -1);
  const closes = days.map((d) => d.close);
  const last30 = days.slice(-30);

  let streak = 0;
  for (let i = closes.length - 1; i > 0; i--) {
    const move = Math.sign(closes[i]! - closes[i - 1]!);
    if (move === 0 || (streak !== 0 && move !== Math.sign(streak))) break;
    streak += move;
  }

  const lastVolume = days.at(-1)?.volume ?? 0;
  const priorVolume = average(days.slice(-21, -1).map((d) => d.volume));

  return {
    symbol: instrument.symbol,
    currency: instrument.currency,
    high30: Math.max(...last30.map((d) => d.high)),
    low30: Math.min(...last30.map((d) => d.low)),
    high52: Math.max(...days.map((d) => d.high)),
    low52: Math.min(...days.map((d) => d.low)),
    ma50: average(closes.slice(-50)),
    previousClose: closes.at(-1) ?? 0,
    streak,
    volumeRatio: priorVolume > 0 ? lastVolume / priorVolume : 1,
  };
}

export function deriveSignals(facts: MarketFacts, quote: Quote): Signal[] {
  const { symbol, currency } = facts;
  const price = quote.price;
  const signals: Signal[] = [];
  const add = (signal: Omit<Signal, 'id' | 'symbol'>) =>
    signals.push({ ...signal, id: `${symbol}:${signal.kind}`, symbol });

  if (price >= facts.high52) {
    add({
      kind: 'range-high',
      direction: 'up',
      message: { key: 'high52', level: facts.high52, currency },
      strength: 90,
    });
  } else if (price >= facts.high30) {
    add({
      kind: 'range-high',
      direction: 'up',
      message: { key: 'high30', level: facts.high30, currency },
      strength: 60,
    });
  }

  if (price <= facts.low52) {
    add({
      kind: 'range-low',
      direction: 'down',
      message: { key: 'low52', level: facts.low52, currency },
      strength: 90,
    });
  } else if (price <= facts.low30) {
    add({
      kind: 'range-low',
      direction: 'down',
      message: { key: 'low30', level: facts.low30, currency },
      strength: 60,
    });
  }

  if (Math.abs(quote.changePercent) >= BIG_MOVE_PERCENT) {
    const up = quote.changePercent > 0;
    add({
      kind: 'big-move',
      direction: up ? 'up' : 'down',
      message: { key: 'move', percent: quote.changePercent },
      strength: 50 + Math.abs(quote.changePercent) * 5,
    });
  }

  const crossedUp =
    facts.previousClose < facts.ma50 && price > facts.ma50 * (1 + CROSS_MARGIN);
  const crossedDown =
    facts.previousClose > facts.ma50 && price < facts.ma50 * (1 - CROSS_MARGIN);
  if (crossedUp || crossedDown) {
    add({
      kind: 'ma-cross',
      direction: crossedUp ? 'up' : 'down',
      message: {
        key: 'cross',
        above: crossedUp,
        level: facts.ma50,
        currency,
      },
      strength: 55,
    });
  }

  if (Math.abs(facts.streak) >= MIN_STREAK) {
    const up = facts.streak > 0;
    add({
      kind: 'streak',
      direction: up ? 'up' : 'down',
      message: { key: 'streak', days: facts.streak },
      strength: 35 + Math.abs(facts.streak) * 3,
    });
  }

  if (facts.volumeRatio >= HEAVY_VOLUME_RATIO) {
    add({
      kind: 'volume',
      direction: 'neutral',
      message: { key: 'volume', ratio: facts.volumeRatio },
      strength: 30 + facts.volumeRatio * 5,
    });
  }

  return signals.sort((a, b) => b.strength - a.strength);
}
