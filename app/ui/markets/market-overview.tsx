import { fetchMarketRows } from '@/app/lib/data';
import MarketBreadth from '@/app/ui/markets/market-breadth';
import {
  parseOverviewParams,
  type SearchParams,
} from '@/app/ui/markets/overview-params';
import TickerStrip from '@/app/ui/markets/ticker-strip';

// Server wrappers: fetch the selected market's snapshot and hand it to live client parts.

const TICKER_SIZE = 20;

async function marketRows(searchParams: Promise<SearchParams>) {
  const { market } = parseOverviewParams(await searchParams);
  return fetchMarketRows(market);
}

export async function Ticker({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  // The catalogue is ordered by prominence, so the first listings make the strip.
  const rows = (await marketRows(searchParams)).slice(0, TICKER_SIZE);
  return <TickerStrip initial={rows.map((row) => row.quote)} />;
}

export async function MarketStats({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const rows = await marketRows(searchParams);
  return <MarketBreadth initial={rows.map((row) => row.quote)} />;
}
