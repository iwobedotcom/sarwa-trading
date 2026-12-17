import { StarIcon } from '@heroicons/react/24/outline';
import Link from '@/app/ui/link';
import {
  fetchMarketSnapshot,
  fetchWatchlistRows,
  type MarketRow,
} from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import { plural } from '@/app/lib/i18n/translate';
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
            <bdi>{instrument.symbol}</bdi>
          </Link>
          <p className="truncate text-xs text-muted">{instrument.name}</p>
        </div>
        <StarButton
          symbol={instrument.symbol}
          starred={starred}
          className="-me-1 -mt-1"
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
  const [rows, { t }] = await Promise.all([fetchMarketSnapshot(), getI18n()]);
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
        <h2 className="font-semibold">{t.watchlist.emptyTitle}</h2>
        <p className="max-w-sm text-sm text-muted">{t.watchlist.emptyBody}</p>
        <Link
          href="/"
          className="mt-3 rounded-lg bg-accent-solid px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          {t.watchlist.browse}
        </Link>
      </Card>
      <section aria-labelledby="picks-heading" className="mt-8">
        <h2
          id="picks-heading"
          className="mb-3 text-[15px] font-semibold tracking-tight"
        >
          {t.watchlist.movers}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {picks.map((row) => (
            <WatchCard key={row.instrument.symbol} row={row} starred={false} />
          ))}
        </ul>
      </section>
    </>
  );
}

export default async function WatchlistGrid() {
  const [rows, { locale, t }] = await Promise.all([
    fetchWatchlistRows(),
    getI18n(),
  ]);
  if (rows.length === 0) return <EmptyWatchlist />;

  return (
    <section aria-labelledby="watchlist-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="watchlist-heading"
          className="text-[15px] font-semibold tracking-tight"
        >
          {t.watchlist.starred}
        </h2>
        <p className="text-sm text-muted tabular-nums">
          {plural(locale, t.watchlist.count, rows.length)} · {t.watchlist.live}
        </p>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {rows.map((row) => (
          <WatchCard key={row.instrument.symbol} row={row} starred />
        ))}
      </ul>
    </section>
  );
}
