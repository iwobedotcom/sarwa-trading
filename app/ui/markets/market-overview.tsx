import { fetchMarketSnapshot } from '@/app/lib/data';
import MarketBreadth from '@/app/ui/markets/market-breadth';
import TickerStrip from '@/app/ui/markets/ticker-strip';

// Server wrappers: fetch the per-request snapshot and hand it to the live client components.

export async function Ticker() {
  const rows = await fetchMarketSnapshot();
  return <TickerStrip initial={rows.map((row) => row.quote)} />;
}

export async function MarketStats() {
  const rows = await fetchMarketSnapshot();
  return <MarketBreadth initial={rows.map((row) => row.quote)} />;
}
