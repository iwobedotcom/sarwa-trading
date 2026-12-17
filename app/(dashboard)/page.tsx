import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MarketStats, Ticker } from '@/app/ui/markets/market-overview';
import MarketTabs from '@/app/ui/markets/market-tabs';
import StockTable from '@/app/ui/markets/stock-table';
import PageHeader from '@/app/ui/page-header';
import Search from '@/app/ui/search';
import MarketSignals from '@/app/ui/signals/market-signals';
import {
  MarketStatsSkeleton,
  MarketTabsSkeleton,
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
        <Suspense fallback={<SearchSkeleton />}>
          <Search placeholder="Search stocks…" />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<MarketTabsSkeleton />}>
        <MarketTabs searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<TickerSkeleton />}>
        <Ticker searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<MarketStatsSkeleton />}>
        <MarketStats searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<SignalsSkeleton />}>
        <MarketSignals searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<StockTableSkeleton />}>
        <StockTable searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
