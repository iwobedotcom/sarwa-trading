import type { Metadata } from 'next';
import { getI18n } from '@/app/lib/i18n/server';
import { Suspense } from 'react';
import ActivityFeed from '@/app/ui/activity/activity-feed';
import PageHeader from '@/app/ui/page-header';
import { ActivityFeedSkeleton, WatchlistSkeleton } from '@/app/ui/skeletons';
import WatchlistGrid from '@/app/ui/watchlist/watchlist-grid';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.watchlist.title };
}

export default async function Page() {
  const { t } = await getI18n();
  return (
    <>
      <PageHeader
        title={t.watchlist.title}
        description={t.watchlist.description}
      />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Suspense fallback={<WatchlistSkeleton />}>
            <WatchlistGrid />
          </Suspense>
        </div>
        <Suspense fallback={<ActivityFeedSkeleton />}>
          <ActivityFeed />
        </Suspense>
      </div>
    </>
  );
}
