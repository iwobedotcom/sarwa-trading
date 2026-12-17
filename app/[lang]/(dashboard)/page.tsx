import type { Metadata } from 'next';
import { getI18n } from '@/app/lib/i18n/server';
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.overview.metaTitle };
}

export default async function Page(props: PageProps<'/[lang]'>) {
  const { t } = await getI18n();
  return (
    <>
      <PageHeader title={t.overview.title} description={t.overview.description}>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Suspense fallback={<MarketPickerSkeleton />}>
            <MarketPicker searchParams={props.searchParams} />
          </Suspense>
          <Suspense fallback={<SearchSkeleton />}>
            <Search placeholder={t.search.pagePlaceholder} />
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
