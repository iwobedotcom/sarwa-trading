import type { Metadata } from 'next';
import { Suspense } from 'react';
import RecentlyViewed from '@/app/ui/activity/recently-viewed';
import { MarketStats, Ticker } from '@/app/ui/markets/market-overview';
import MarketPicker from '@/app/ui/markets/market-picker';
import StockTable from '@/app/ui/markets/stock-table';
import PageHeader from '@/app/ui/page-header';
import Search from '@/app/ui/search';
import MarketSignals from '@/app/ui/signals/market-signals';
import {
  MarketStatsSkeleton,
  MarketPickerSkeleton,
  SearchSkeleton,
  SignalsSkeleton,
  StockTableSkeleton,
  TickerSkeleton,
} from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Market overview',
};

export default function Page(props: PageProps<'/'>) {
  return (
    <>
      <PageHeader
        title="Market overview"
        description="Live prices across six markets, updated every second."
      >
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Suspense fallback={<MarketPickerSkeleton />}>
            <MarketPicker searchParams={props.searchParams} />
          </Suspense>
          <Suspense fallback={<SearchSkeleton />}>
            <Search placeholder="Search stocks…" />
          </Suspense>
        </div>
      </PageHeader>
      <Suspense fallback={<TickerSkeleton />}>
        <Ticker searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<MarketStatsSkeleton />}>
        <MarketStats searchParams={props.searchParams} />
      </Suspense>
      {/* No skeleton: most first visits have nothing to show here. */}
      <Suspense fallback={null}>
        <RecentlyViewed />
      </Suspense>
      <Suspense fallback={<StockTableSkeleton />}>
        <StockTable searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<SignalsSkeleton />}>
        <MarketSignals searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
