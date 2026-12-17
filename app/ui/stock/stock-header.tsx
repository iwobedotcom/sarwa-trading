import { Suspense } from 'react';
import type { Instrument } from '@/app/lib/definitions';
import { getI18n } from '@/app/lib/i18n/server';
import Flag from '@/app/ui/flag';
import { LiveChangeBadge } from '@/app/ui/live-price';
import { StarButtonSkeleton } from '@/app/ui/skeletons';
import StockAvatar from '@/app/ui/stock-avatar';
import StarToggle from '@/app/ui/watchlist/star-toggle';

export default async function StockHeader({
  instrument,
}: {
  instrument: Instrument;
}) {
  const { t } = await getI18n();
  return (
    <div className="mb-6 flex items-center gap-3 md:mb-8 md:gap-4">
      <StockAvatar symbol={instrument.symbol} size="lg" />
      <div className="min-w-0 grow">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">
            <bdi>{instrument.symbol}</bdi>
          </h1>
          <LiveChangeBadge symbol={instrument.symbol} />
        </div>
        <p className="mt-0.5 truncate text-sm text-muted md:text-[15px]">
          {instrument.name}
          <span aria-hidden className="mx-1.5 text-subtle">
            ·
          </span>
          {instrument.exchange}
          <span aria-hidden className="mx-1.5 text-subtle">
            ·
          </span>
          {t.sectors[instrument.sector] ?? instrument.sector}
          <span aria-hidden className="mx-1.5 text-subtle">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 align-middle">
            <Flag market={instrument.market} className="h-3 w-[18px]" />
            {t.markets[instrument.market]}
          </span>
        </p>
      </div>
      <Suspense fallback={<StarButtonSkeleton variant="pill" />}>
        <StarToggle symbol={instrument.symbol} variant="pill" />
      </Suspense>
    </div>
  );
}
