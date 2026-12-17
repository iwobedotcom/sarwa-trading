import type { Market, MarketId } from '@/app/lib/definitions';

// Markets the app lists. Adding one is data only: an entry here plus its listings in
// instruments.ts. Trading is simulated around the clock in every market (see README).
export const markets: readonly Market[] = [
  {
    id: 'us',
    name: 'United States',
    shortName: 'US',
    currency: 'USD',
    timeZone: 'America/New_York',
    exchanges: ['NASDAQ', 'NYSE', 'NYSE Arca'],
  },
  {
    id: 'ae',
    name: 'United Arab Emirates',
    shortName: 'UAE',
    currency: 'AED',
    timeZone: 'Asia/Dubai',
    exchanges: ['DFM', 'ADX'],
  },
  {
    id: 'sa',
    name: 'Saudi Arabia',
    shortName: 'Saudi',
    currency: 'SAR',
    timeZone: 'Asia/Riyadh',
    exchanges: ['Tadawul'],
  },
  {
    id: 'in',
    name: 'India',
    shortName: 'India',
    currency: 'INR',
    timeZone: 'Asia/Kolkata',
    exchanges: ['NSE'],
  },
  {
    id: 'gb',
    name: 'United Kingdom',
    shortName: 'UK',
    currency: 'GBX',
    timeZone: 'Europe/London',
    exchanges: ['LSE'],
  },
  {
    id: 'jp',
    name: 'Japan',
    shortName: 'Japan',
    currency: 'JPY',
    timeZone: 'Asia/Tokyo',
    exchanges: ['TSE'],
  },
];

const byId = new Map(markets.map((market) => [market.id, market]));

export const DEFAULT_MARKET: MarketId = 'us';

export const getMarket = (id: MarketId): Market => byId.get(id)!;

export const isMarketId = (value: string): value is MarketId =>
  byId.has(value as MarketId);
