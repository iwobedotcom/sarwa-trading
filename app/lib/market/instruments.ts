import type { Instrument } from '@/app/lib/definitions';

type Spec = Pick<
  Instrument,
  'symbol' | 'name' | 'exchange' | 'sector' | 'basePrice' | 'volatility'
> & { drift?: number };

const stock = (spec: Spec): Instrument => ({
  assetClass: 'stock',
  currency: 'USD',
  drift: 0.08,
  ...spec,
});

// Names and tickers are real for familiarity; every price is simulated.
export const instruments: readonly Instrument[] = [
  stock({
    symbol: 'AAPL',
    name: 'Apple Inc.',
    exchange: 'NASDAQ',
    sector: 'Technology',
    basePrice: 231.4,
    volatility: 0.25,
  }),
  stock({
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    exchange: 'NASDAQ',
    sector: 'Technology',
    basePrice: 438.9,
    volatility: 0.22,
  }),
  stock({
    symbol: 'NVDA',
    name: 'NVIDIA Corp.',
    exchange: 'NASDAQ',
    sector: 'Technology',
    basePrice: 142.2,
    volatility: 0.5,
    drift: 0.2,
  }),
  stock({
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    exchange: 'NASDAQ',
    sector: 'Communication',
    basePrice: 176.3,
    volatility: 0.28,
  }),
  stock({
    symbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    exchange: 'NASDAQ',
    sector: 'Consumer discretionary',
    basePrice: 197.6,
    volatility: 0.3,
  }),
  stock({
    symbol: 'META',
    name: 'Meta Platforms, Inc.',
    exchange: 'NASDAQ',
    sector: 'Communication',
    basePrice: 589.3,
    volatility: 0.35,
    drift: 0.12,
  }),
  stock({
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    exchange: 'NASDAQ',
    sector: 'Consumer discretionary',
    basePrice: 251.1,
    volatility: 0.6,
    drift: 0.05,
  }),
  stock({
    symbol: 'AMD',
    name: 'Advanced Micro Devices',
    exchange: 'NASDAQ',
    sector: 'Technology',
    basePrice: 124.9,
    volatility: 0.5,
  }),
  stock({
    symbol: 'NFLX',
    name: 'Netflix, Inc.',
    exchange: 'NASDAQ',
    sector: 'Communication',
    basePrice: 905.7,
    volatility: 0.38,
    drift: 0.1,
  }),
  stock({
    symbol: 'ADBE',
    name: 'Adobe Inc.',
    exchange: 'NASDAQ',
    sector: 'Technology',
    basePrice: 512.3,
    volatility: 0.3,
    drift: 0.03,
  }),
  stock({
    symbol: 'COST',
    name: 'Costco Wholesale',
    exchange: 'NASDAQ',
    sector: 'Consumer staples',
    basePrice: 948.1,
    volatility: 0.18,
    drift: 0.1,
  }),
  stock({
    symbol: 'JPM',
    name: 'JPMorgan Chase & Co.',
    exchange: 'NYSE',
    sector: 'Financials',
    basePrice: 242.1,
    volatility: 0.2,
  }),
  stock({
    symbol: 'V',
    name: 'Visa Inc.',
    exchange: 'NYSE',
    sector: 'Financials',
    basePrice: 312.5,
    volatility: 0.18,
  }),
  stock({
    symbol: 'UNH',
    name: 'UnitedHealth Group',
    exchange: 'NYSE',
    sector: 'Healthcare',
    basePrice: 521.8,
    volatility: 0.22,
    drift: 0.04,
  }),
  stock({
    symbol: 'LLY',
    name: 'Eli Lilly and Co.',
    exchange: 'NYSE',
    sector: 'Healthcare',
    basePrice: 788.4,
    volatility: 0.3,
    drift: 0.15,
  }),
  stock({
    symbol: 'XOM',
    name: 'Exxon Mobil Corp.',
    exchange: 'NYSE',
    sector: 'Energy',
    basePrice: 118.6,
    volatility: 0.22,
    drift: 0.03,
  }),
  stock({
    symbol: 'WMT',
    name: 'Walmart Inc.',
    exchange: 'NYSE',
    sector: 'Consumer staples',
    basePrice: 91.3,
    volatility: 0.17,
  }),
  stock({
    symbol: 'KO',
    name: 'The Coca-Cola Co.',
    exchange: 'NYSE',
    sector: 'Consumer staples',
    basePrice: 63.2,
    volatility: 0.14,
    drift: 0.04,
  }),
  stock({
    symbol: 'DIS',
    name: 'The Walt Disney Co.',
    exchange: 'NYSE',
    sector: 'Communication',
    basePrice: 112.4,
    volatility: 0.25,
    drift: 0.02,
  }),
  stock({
    symbol: 'NKE',
    name: 'Nike, Inc.',
    exchange: 'NYSE',
    sector: 'Consumer discretionary',
    basePrice: 76.4,
    volatility: 0.3,
    drift: -0.02,
  }),
];

const bySymbol = new Map(instruments.map((i) => [i.symbol, i]));

export const getInstrument = (symbol: string) =>
  bySymbol.get(symbol.toUpperCase());

export const isKnownSymbol = (symbol: string) =>
  bySymbol.has(symbol.toUpperCase());
