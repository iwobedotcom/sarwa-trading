import type {
  Instrument,
  MarketFacts,
  Quote,
  Signal,
} from '@/app/lib/definitions';
import { getCandles } from '@/app/lib/market/engine';
import { formatCurrency, formatPercent } from '@/app/lib/utils';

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
  const money = (amount: number) => formatCurrency(amount, { currency });
  const price = quote.price;
  const signals: Signal[] = [];
  const add = (signal: Omit<Signal, 'id' | 'symbol'>) =>
    signals.push({ ...signal, id: `${symbol}:${signal.kind}`, symbol });

  if (price >= facts.high52) {
    add({
      kind: 'range-high',
      direction: 'up',
      title: 'At a 52-week high',
      detail: `Trading above its previous 52-week high of ${money(facts.high52)}.`,
      strength: 90,
    });
  } else if (price >= facts.high30) {
    add({
      kind: 'range-high',
      direction: 'up',
      title: 'At a 30-day high',
      detail: `Trading above its previous 30-day high of ${money(facts.high30)}.`,
      strength: 60,
    });
  }

  if (price <= facts.low52) {
    add({
      kind: 'range-low',
      direction: 'down',
      title: 'At a 52-week low',
      detail: `Trading below its previous 52-week low of ${money(facts.low52)}.`,
      strength: 90,
    });
  } else if (price <= facts.low30) {
    add({
      kind: 'range-low',
      direction: 'down',
      title: 'At a 30-day low',
      detail: `Trading below its previous 30-day low of ${money(facts.low30)}.`,
      strength: 60,
    });
  }

  if (Math.abs(quote.changePercent) >= BIG_MOVE_PERCENT) {
    const up = quote.changePercent > 0;
    add({
      kind: 'big-move',
      direction: up ? 'up' : 'down',
      title: `${up ? 'Up' : 'Down'} ${formatPercent(Math.abs(quote.changePercent)).replace('+', '')} in 24 hours`,
      detail: `A larger move than usual for ${symbol} over the last day.`,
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
      title: `Crossed ${crossedUp ? 'above' : 'below'} its 50-day average`,
      detail: `The 50-day average closing price is ${money(facts.ma50)}.`,
      strength: 55,
    });
  }

  if (Math.abs(facts.streak) >= MIN_STREAK) {
    const up = facts.streak > 0;
    add({
      kind: 'streak',
      direction: up ? 'up' : 'down',
      title: `${up ? 'Up' : 'Down'} ${Math.abs(facts.streak)} days in a row`,
      detail: `Each of the last ${Math.abs(facts.streak)} days closed ${up ? 'higher' : 'lower'} than the day before.`,
      strength: 35 + Math.abs(facts.streak) * 3,
    });
  }

  if (facts.volumeRatio >= HEAVY_VOLUME_RATIO) {
    add({
      kind: 'volume',
      direction: 'neutral',
      title: `Heavy volume: ${facts.volumeRatio.toFixed(1)}× average`,
      detail: 'Yesterday’s trading volume compared with the 20 days before it.',
      strength: 30 + facts.volumeRatio * 5,
    });
  }

  return signals.sort((a, b) => b.strength - a.strength);
}
