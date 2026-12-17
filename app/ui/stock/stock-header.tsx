import type { Instrument } from '@/app/lib/definitions';
import { LiveChangeBadge } from '@/app/ui/live-price';
import StockAvatar from '@/app/ui/stock-avatar';

export default function StockHeader({
  instrument,
}: {
  instrument: Instrument;
}) {
  return (
    <div className="mb-6 flex items-center gap-3 md:mb-8 md:gap-4">
      <StockAvatar symbol={instrument.symbol} size="lg" />
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">
            {instrument.symbol}
          </h1>
          <LiveChangeBadge symbol={instrument.symbol} />
        </div>
        <p className="mt-0.5 text-sm text-muted md:text-[15px]">
          {instrument.name}
          <span aria-hidden className="mx-1.5 text-subtle">
            ·
          </span>
          {instrument.exchange}
          <span aria-hidden className="mx-1.5 text-subtle">
            ·
          </span>
          {instrument.sector}
        </p>
      </div>
    </div>
  );
}
