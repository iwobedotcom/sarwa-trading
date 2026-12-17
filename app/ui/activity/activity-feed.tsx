import { EyeIcon, StarIcon } from '@heroicons/react/16/solid';
// The outline star mirrors the unstarred button.
import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from 'next/link';
import { clearActivity } from '@/app/lib/actions';
import { fetchActivity } from '@/app/lib/data';
import type { ActivityKind } from '@/app/lib/definitions';
import ClearHistory from '@/app/ui/activity/clear-history';
import HistorySync from '@/app/ui/activity/history-sync';
import TimeAgo from '@/app/ui/activity/time-ago';
import { Card, CardHeader } from '@/app/ui/card';

const KINDS: Record<
  ActivityKind,
  { verb: string; icon: typeof StarOutlineIcon; tone: string }
> = {
  view: { verb: 'Viewed', icon: EyeIcon, tone: 'text-subtle' },
  star: { verb: 'Starred', icon: StarIcon, tone: 'text-accent' },
  unstar: {
    verb: 'Removed from watchlist',
    icon: StarOutlineIcon,
    tone: 'text-subtle',
  },
};

/** The visitor's own recent views and watchlist changes, newest first. */
export default async function ActivityFeed() {
  const { rendered, now, items } = await fetchActivity();

  return (
    <Card>
      <HistorySync rendered={rendered} />
      <CardHeader
        title="Your activity"
        description="Saved in this browser only"
        action={
          items.length > 0 ? (
            <ClearHistory action={clearActivity} label="Clear your activity" />
          ) : null
        }
      />
      {items.length === 0 ? (
        <p className="px-5 pt-3 pb-6 text-sm text-muted md:px-6">
          Nothing yet. Stocks you open or star will show up here.
        </p>
      ) : (
        <ol className="p-2 pt-3">
          {items.map((item) => {
            const { verb, icon: Icon, tone } = KINDS[item.kind];
            return (
              <li key={`${item.kind}-${item.symbol}-${item.at}`}>
                <Link
                  href={`/stocks/${item.symbol}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-raised/70"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised">
                    <Icon className={clsx('size-4', tone)} aria-hidden />
                  </span>
                  <span className="min-w-0 grow">
                    <span className="block truncate text-sm">
                      <span className="text-muted">{verb} </span>
                      <span className="font-semibold">{item.symbol}</span>
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {item.name}
                    </span>
                  </span>
                  <TimeAgo at={item.at} now={now} />
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
