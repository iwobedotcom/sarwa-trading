import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';
import { getI18n } from '@/app/lib/i18n/server';
import { fill } from '@/app/lib/i18n/translate';
import { getInstrument, instruments } from '@/app/lib/market/instruments';
import {
  ChartSkeleton,
  KeyStatsSkeleton,
  RelatedStocksSkeleton,
  SignalsSkeleton,
} from '@/app/ui/skeletons';
import TrackView from '@/app/ui/activity/track-view';
import ChartSection from '@/app/ui/stock/chart-section';
import KeyStats from '@/app/ui/stock/key-stats';
import RelatedStocks from '@/app/ui/stock/related-stocks';
import StockHeader from '@/app/ui/stock/stock-header';
import StockSignals from '@/app/ui/signals/stock-signals';

export function generateStaticParams() {
  return instruments.map((instrument) => ({ symbol: instrument.symbol }));
}

export async function generateMetadata(
  props: PageProps<'/[lang]/stocks/[symbol]'>,
): Promise<Metadata> {
  const [{ symbol }, { t }] = await Promise.all([props.params, getI18n()]);
  const instrument = getInstrument(decodeURIComponent(symbol));
  if (!instrument) return { title: t.stock.notFound };
  return {
    title: `${instrument.symbol} · ${instrument.name}`,
    description: fill(t.stock.metaDescription, instrument),
  };
}

export default async function Page(
  props: PageProps<'/[lang]/stocks/[symbol]'>,
) {
  const { symbol: raw, lang } = await props.params;
  const instrument = getInstrument(decodeURIComponent(raw));
  if (!instrument) notFound();
  // One canonical URL per stock: /stocks/aapl → /stocks/AAPL.
  if (raw !== instrument.symbol)
    permanentRedirect(`/${lang}/stocks/${instrument.symbol}`);

  const { symbol } = instrument;
  return (
    <>
      <TrackView symbol={symbol} />
      <StockHeader instrument={instrument} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Suspense key={symbol} fallback={<ChartSkeleton />}>
            <ChartSection symbol={symbol} searchParams={props.searchParams} />
          </Suspense>
          <Suspense fallback={<SignalsSkeleton rows={2} />}>
            <StockSignals symbol={symbol} />
          </Suspense>
        </div>
        <div className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Suspense fallback={<KeyStatsSkeleton />}>
            <KeyStats symbol={symbol} />
          </Suspense>
          <Suspense fallback={<RelatedStocksSkeleton />}>
            <RelatedStocks symbol={symbol} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
