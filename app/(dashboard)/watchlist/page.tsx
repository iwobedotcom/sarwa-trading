import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageHeader from '@/app/ui/page-header';
import { WatchlistSkeleton } from '@/app/ui/skeletons';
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
      <Suspense fallback={<WatchlistSkeleton />}>
        <WatchlistGrid />
      </Suspense>
    </>
  );
}
