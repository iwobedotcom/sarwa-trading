import {
  CURRENCY_DECIMALS,
  type Candle,
  type Instrument,
  type Quote,
  type Range,
} from '@/app/lib/definitions';

/*
 * Deterministic price engine.
 *
 * A price is a pure function of (instrument, time): the log price is a trend line plus
 * layered value noise at time scales from seconds to years (fractal noise). That gives:
 *   - consistency: history, server-rendered quotes, socket ticks and the in-browser
 *     fallback feed all agree on the price at any instant;
 *   - realism at every zoom level: a 1D chart and a 5Y chart both look like markets;
 *   - no state: any past or present moment is computed in O(octaves).
 */

export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
const YEAR = 365.25 * DAY;

/** Live prices move on whole-second boundaries. */
export const TICK_INTERVAL = SECOND;

/** The trend line passes through `basePrice` at this moment (2026-12-01T00:00Z). */
const ANCHOR = Date.UTC(2026, 11, 1);

/** Share of seconds in which an instrument trades, so updates arrive irregularly. */
const TRADE_PROBABILITY = 0.7;

// Noise layers. Amplitude grows with sqrt(period), like Brownian motion, so intraday
// moves match each instrument's volatility. The fastest layers are boosted so prices
// visibly move tick to tick (micro-structure noise); layers longer than a month are
// damped to mimic mean reversion, keeping prices near their familiar levels.
const OCTAVES = [
  { period: 4 * SECOND, weight: 3 },
  { period: 30 * SECOND, weight: 2 },
  { period: 4 * MINUTE, weight: 0.9 },
  { period: 30 * MINUTE, weight: 0.9 },
  { period: 4 * HOUR, weight: 0.9 },
  { period: DAY, weight: 0.9 },
  { period: 5 * DAY, weight: 0.9 },
  { period: 30 * DAY, weight: 0.55 },
  { period: 120 * DAY, weight: 0.35 },
  { period: YEAR, weight: 0.3 },
  { period: 3 * YEAR, weight: 0.25 },
].map(({ period, weight }) => ({
  period,
  /** Multiply by an instrument's volatility to get the layer's log-price amplitude. */
  scale: Math.sqrt(period / YEAR) * weight,
}));

/** FNV-1a: stable 32-bit seed per symbol. */
function seedOf(symbol: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < symbol.length; i++) {
    hash ^= symbol.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Integer hash to a float in [-1, 1). `n` may exceed 32 bits, so both halves are mixed in. */
function lattice(seed: number, octave: number, n: number) {
  const lo = n >>> 0;
  const hi = Math.floor(n / 0x1_0000_0000) >>> 0;
  let h = seed ^ Math.imul(octave + 1, 0x9e3779b1);
  h = Math.imul(h ^ lo, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h ^ hi, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x27d4eb2d);
  h ^= h >>> 15;
  return (h >>> 0) / 0x8000_0000 - 1;
}

function valueNoise(seed: number, octave: number, x: number) {
  const i = Math.floor(x);
  const f = x - i;
  const smooth = f * f * (3 - 2 * f);
  const a = lattice(seed, octave, i);
  const b = lattice(seed, octave, i + 1);
  return a + (b - a) * smooth;
}

/** Rounds to the instrument's quote precision (whole cents, or tenths of a yen). */
function roundPrice(instrument: Instrument, price: number) {
  const factor = 10 ** CURRENCY_DECIMALS[instrument.currency];
  return Math.round(price * factor) / factor;
}

/**
 * Simulated price of `instrument` at epoch-millisecond `time`.
 * `minPeriod` skips noise layers faster than it, for smooth overview lines whose
 * sampling step would otherwise alias second-by-second jitter into zig-zags.
 */
export function priceAt(
  instrument: Instrument,
  time: number,
  { minPeriod = 0 }: { minPeriod?: number } = {},
) {
  const seed = seedOf(instrument.symbol);
  let logPrice =
    Math.log(instrument.basePrice) +
    (instrument.drift * (time - ANCHOR)) / YEAR;

  OCTAVES.forEach(({ period, scale }, k) => {
    if (period < minPeriod) return;
    logPrice +=
      instrument.volatility * scale * valueNoise(seed, k, time / period);
  });

  return roundPrice(instrument, Math.exp(logPrice));
}

export const alignToTick = (time: number) =>
  Math.floor(time / TICK_INTERVAL) * TICK_INTERVAL;

/** Whether the instrument prints a trade in the tick starting at `tickTime`. */
export function tradesAt(instrument: Instrument, tickTime: number) {
  const roll = lattice(seedOf(instrument.symbol), 99, tickTime / TICK_INTERVAL);
  return (roll + 1) / 2 < TRADE_PROBABILITY;
}

/** Latest quote at or before `time`, with change over the previous 24 hours. */
export function quoteAt(instrument: Instrument, time: number): Quote {
  const timestamp = alignToTick(time);
  const price = priceAt(instrument, timestamp);
  const previous = priceAt(instrument, timestamp - DAY);
  const change = roundPrice(instrument, price - previous);
  return {
    symbol: instrument.symbol,
    price,
    change,
    changePercent: Math.round((change / previous) * 10_000) / 100,
    timestamp,
  };
}

type RangeConfig = { span: number; interval: number };

/** How far back each range looks and how wide each candle is. */
export const RANGE_CONFIG: Record<Range, RangeConfig> = {
  '1D': { span: DAY, interval: 5 * MINUTE },
  '1W': { span: 7 * DAY, interval: 30 * MINUTE },
  '1M': { span: 30 * DAY, interval: 2 * HOUR },
  '1Y': { span: 365 * DAY, interval: DAY },
  ALL: { span: 5 * 365 * DAY, interval: 7 * DAY },
};

const SAMPLES_PER_CANDLE = 8;

/**
 * OHLC candles covering `range` up to `now`. The last candle is still forming and
 * closes at the live price, so a chart joins up seamlessly with the socket feed.
 */
export function getCandles(
  instrument: Instrument,
  range: Range,
  now: number,
): Candle[] {
  const { span, interval } = RANGE_CONFIG[range];
  const end = alignToTick(now);
  const firstBucket = Math.floor((end - span) / interval) * interval + interval;
  const candles: Candle[] = [];

  for (let start = firstBucket; start <= end; start += interval) {
    const bucketEnd = Math.min(start + interval, end);
    let open = 0;
    let close = 0;
    let high = -Infinity;
    let low = Infinity;

    for (let s = 0; s <= SAMPLES_PER_CANDLE; s++) {
      const t = start + ((bucketEnd - start) * s) / SAMPLES_PER_CANDLE;
      const price = priceAt(instrument, alignToTick(t));
      if (s === 0) open = price;
      close = price;
      high = Math.max(high, price);
      low = Math.min(low, price);
    }

    candles.push({
      time: start,
      open,
      high,
      low,
      close,
      volume: simulatedVolume(instrument, start, interval, high - low),
    });
  }

  return candles;
}

function simulatedVolume(
  instrument: Instrument,
  start: number,
  interval: number,
  priceRange: number,
) {
  const noise =
    (lattice(seedOf(instrument.symbol), 77, start / interval) + 1) / 2;
  const activity = 1 + (priceRange / instrument.basePrice) * 40;
  const perHour = 2_000_000 / Math.sqrt(instrument.basePrice / 50);
  return Math.round(perHour * (interval / HOUR) * activity * (0.6 + noise));
}

/**
 * Evenly spaced prices over the last 24 hours, for list-row sparklines. Smoothed to the
 * sampling step, except the end points, which are exact so the line agrees with the
 * 24h change (same colour) and ends at the live price.
 */
export function getSparkline(instrument: Instrument, now: number, points = 48) {
  const end = alignToTick(now);
  const step = DAY / (points - 1);
  return Array.from({ length: points }, (_, i) =>
    i === 0 || i === points - 1
      ? priceAt(instrument, i === 0 ? end - DAY : end)
      : priceAt(instrument, alignToTick(end - DAY + i * step), {
          minPeriod: step,
        }),
  );
}
