import { StarIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import {
  fetchMarketSnapshot,
  fetchWatchlistRows,
  type MarketRow,
} from '@/app/lib/data';
import { Card } from '@/app/ui/card';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';
import Sparkline from '@/app/ui/sparkline';
import StockAvatar from '@/app/ui/stock-avatar';
import StarButton from '@/app/ui/watchlist/star-button';

function WatchCard({ row, starred }: { row: MarketRow; starred: boolean }) {
  const { instrument, quote, sparkline } = row;
  return (
    <li className="group relative rounded-2xl border border-border surface-card p-4 transition-colors hover:border-border-strong md:p-5">
      <div className="flex items-start gap-3">
        <StockAvatar symbol={instrument.symbol} />
        <div className="min-w-0 grow">
          <Link
            href={`/stocks/${instrument.symbol}`}
            className="font-semibold after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus-ring"
          >
            {instrument.symbol}
          </Link>
          <p className="truncate text-xs text-muted">{instrument.name}</p>
        </div>
        <StarButton
          symbol={instrument.symbol}
          starred={starred}
          className="-mt-1 -mr-1"
        />
      </div>
      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold tracking-tight">
            <LivePrice symbol={instrument.symbol} initial={quote} />
          </p>
          <div className="mt-1.5">
            <LiveChangeBadge
              symbol={instrument.symbol}
              initial={quote}
              size="sm"
            />
          </div>
        </div>
        <Sparkline points={sparkline} className="h-12 w-28" />
      </div>
    </li>
  );
}

/** Shown instead of the grid when nothing is starred: explains how, and offers a few picks. */
async function EmptyWatchlist() {
  const rows = await fetchMarketSnapshot();
  const picks = [...rows]
    .sort(
      (a, b) =>
        Math.abs(b.quote.changePercent) - Math.abs(a.quote.changePercent),
    )
    .slice(0, 4);

  return (
    <>
      <Card className="flex flex-col items-center gap-2 px-6 py-14 text-center">
        <span className="mb-2 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-raised">
          <StarIcon className="size-6 text-subtle" aria-hidden />
        </span>
        <h2 className="font-semibold">Your watchlist is empty</h2>
        <p className="max-w-sm text-sm text-muted">
          Star a stock from the market overview or its detail page and it will
          show up here, with live prices.
        </p>
        <Link
          href="/"
          className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          Browse markets
        </Link>
      </Card>
      <section aria-labelledby="picks-heading" className="mt-8">
        <h2
          id="picks-heading"
          className="mb-3 text-[15px] font-semibold tracking-tight"
        >
          Today&apos;s biggest movers
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {picks.map((row) => (
            <WatchCard key={row.instrument.symbol} row={row} starred={false} />
          ))}
        </ul>
      </section>
    </>
  );
}

export default async function WatchlistGrid() {
  const rows = await fetchWatchlistRows();
  if (rows.length === 0) return <EmptyWatchlist />;

  return (
    <section aria-labelledby="watchlist-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="watchlist-heading"
          className="text-[15px] font-semibold tracking-tight"
        >
          Starred stocks
        </h2>
        <p className="text-sm text-muted tabular-nums">
          {rows.length} {rows.length === 1 ? 'stock' : 'stocks'} · prices update
          live
        </p>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => (
          <WatchCard key={row.instrument.symbol} row={row} starred />
        ))}
      </ul>
    </section>
  );
}
