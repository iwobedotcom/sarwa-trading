// Shared types for market data, realtime feeds and the UI.

/** Stocks ship today; crypto is a planned extension (see docs/decisions/0008). */
export type AssetClass = 'stock' | 'crypto';

export type Instrument = {
  symbol: string;
  name: string;
  exchange: string;
  sector: string;
  assetClass: AssetClass;
  currency: 'USD';
  /** Long-run price level the simulation is anchored to. */
  basePrice: number;
  /** Annualised volatility, e.g. 0.25 means 25%. */
  volatility: number;
  /** Annualised drift of the log price, e.g. 0.08 means +8% a year. */
  drift: number;
};

export type Quote = {
  symbol: string;
  price: number;
  /** Absolute change over the last 24 hours. */
  change: number;
  /** Percentage change over the last 24 hours (1.5 means 1.5%). */
  changePercent: number;
  /** Epoch milliseconds the price is valid for. */
  timestamp: number;
};

export type Candle = {
  /** Epoch milliseconds at the start of the bucket. */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export const RANGES = ['1D', '1W', '1M', '1Y', 'ALL'] as const;
export type Range = (typeof RANGES)[number];

export type ConnectionStatus =
  'connecting' | 'live' | 'reconnecting' | 'offline';

export const CHART_TYPES = ['line', 'candle'] as const;
export type ChartType = (typeof CHART_TYPES)[number];

/** Per-stock statistics from completed days, the input for market signals. */
export type MarketFacts = {
  symbol: string;
  high30: number;
  low30: number;
  high52: number;
  low52: number;
  ma50: number;
  /** Last completed day's close, to detect a fresh cross of the 50-day average. */
  previousClose: number;
  /** Consecutive completed days closing higher (positive) or lower (negative). */
  streak: number;
  /** Last completed day's volume relative to the 20 days before it. */
  volumeRatio: number;
};

export type SignalKind =
  'range-high' | 'range-low' | 'big-move' | 'streak' | 'ma-cross' | 'volume';

/** A factual market event (never a recommendation). */
export type Signal = {
  id: string;
  symbol: string;
  kind: SignalKind;
  direction: 'up' | 'down' | 'neutral';
  title: string;
  detail: string;
  /** Higher sorts first; comparable across kinds. */
  strength: number;
};
