import type { Metadata } from 'next';
import { Suspense } from 'react';
import ActivityFeed from '@/app/ui/activity/activity-feed';
import PageHeader from '@/app/ui/page-header';
import { ActivityFeedSkeleton, WatchlistSkeleton } from '@/app/ui/skeletons';
import WatchlistGrid from '@/app/ui/watchlist/watchlist-grid';

export const metadata: Metadata = {
  title: 'Watchlist',
};

export default function Page() {
  return (
    <>
      <PageHeader
        title="Watchlist"
        description="The stocks you've starred, all in one place."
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
