import Link from '@/app/ui/link';
import { clearRecentlyViewed } from '@/app/lib/actions';
import { fetchRecentlyViewed } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import ClearHistory from '@/app/ui/activity/clear-history';
import HistorySync from '@/app/ui/activity/history-sync';
import { Card, CardHeader } from '@/app/ui/card';
import Flag from '@/app/ui/flag';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';
import StockAvatar from '@/app/ui/stock-avatar';

/** The stocks this browser opened last, across every market. Hidden until there are some. */
export default async function RecentlyViewed() {
  const [{ rendered, rows }, { t }] = await Promise.all([
    fetchRecentlyViewed(),
    getI18n(),
  ]);

  return (
    <>
      <HistorySync rendered={rendered} />
      {rows.length > 0 ? (
        <Card className="mt-4">
          <CardHeader
            title={t.activity.recentlyViewed}
            description={t.activity.recentDescription}
            action={
              <ClearHistory
                action={clearRecentlyViewed}
                label={t.activity.clearRecent}
                text={t.activity.clear}
              />
            }
          />
          <ul className="grid grid-cols-2 gap-2 p-3 pt-4 sm:grid-cols-3 md:p-4 xl:grid-cols-6">
            {rows.map(({ instrument, quote }) => (
              <li key={instrument.symbol}>
                <Link
                  href={`/stocks/${instrument.symbol}`}
                  className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface-raised/40 p-3 transition-colors hover:border-border-strong hover:bg-surface-raised/70"
                >
                  <span className="flex items-center gap-2.5">
                    <StockAvatar symbol={instrument.symbol} size="sm" />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <bdi className="truncate">{instrument.symbol}</bdi>
                        <Flag
                          market={instrument.market}
                          className="h-2.5 w-[15px]"
                        />
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {instrument.name}
                      </span>
                    </span>
                  </span>
                  <span className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <LivePrice
                      symbol={instrument.symbol}
                      initial={quote}
                      className="text-sm font-medium"
                    />
                    <LiveChangeBadge
                      symbol={instrument.symbol}
                      initial={quote}
                      size="sm"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
