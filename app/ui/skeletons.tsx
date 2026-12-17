import clsx from 'clsx';
import { Card } from '@/app/ui/card';

// Loading placeholders shaped like the content they stand in for, so nothing jumps
// when data streams in.

const shimmer =
  'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:bg-linear-to-r before:from-transparent before:via-foreground/[0.04] before:to-transparent motion-safe:before:animate-shimmer';

function Bone({ className }: { className?: string }) {
  return <div className={clsx('rounded-md bg-surface-raised', className)} />;
}

export function SearchSkeleton() {
  return (
    <div className="h-10 w-full rounded-xl border border-border bg-surface/70 sm:w-72" />
  );
}

export function TickerSkeleton() {
  return (
    <Card className={clsx(shimmer, 'flex h-12 items-center gap-8 px-5')}>
      {Array.from({ length: 8 }, (_, i) => (
        <Bone key={i} className="h-3.5 w-32 shrink-0" />
      ))}
    </Card>
  );
}

export function MarketStatsSkeleton() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Card key={i} className={clsx(shimmer, 'h-[124px] p-4 md:p-5')}>
          <Bone className="h-3 w-20" />
          <Bone className="mt-4 h-6 w-28" />
          <Bone className="mt-4 h-3 w-24" />
        </Card>
      ))}
    </div>
  );
}

export function StockTableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <Card className={clsx(shimmer, 'mt-4 p-2')}>
      <div className="px-4 pt-3 pb-4">
        <Bone className="h-4 w-24" />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-16 items-center gap-3 px-4">
          <Bone className="size-9 shrink-0 rounded-xl" />
          <div className="grow">
            <Bone className="h-3.5 w-14" />
            <Bone className="mt-2 h-3 w-32" />
          </div>
          <Bone className="hidden h-7 w-24 sm:block" />
          <Bone className="h-3.5 w-20" />
        </div>
      ))}
    </Card>
  );
}

export function ChartSkeleton() {
  return (
    <Card className={clsx(shimmer, 'p-5 md:p-6')}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Bone className="h-10 w-48 md:h-12" />
          <Bone className="mt-3 h-4 w-40" />
        </div>
        <Bone className="h-8 w-64 rounded-xl" />
      </div>
      <Bone className="mt-6 h-[316px] w-full rounded-xl md:h-[396px]" />
    </Card>
  );
}

export function KeyStatsSkeleton() {
  return (
    <Card className={clsx(shimmer, 'p-5 md:p-6')}>
      <Bone className="h-4 w-20" />
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <Bone className="h-3 w-16" />
            <Bone className="mt-2 h-4 w-20" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function RelatedStocksSkeleton() {
  return (
    <Card className={clsx(shimmer, 'p-5 md:p-6')}>
      <Bone className="h-4 w-36" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="mt-5 flex items-center gap-3">
          <Bone className="size-8 shrink-0 rounded-lg" />
          <div className="grow">
            <Bone className="h-3.5 w-12" />
            <Bone className="mt-2 h-3 w-24" />
          </div>
          <Bone className="h-3.5 w-16" />
        </div>
      ))}
    </Card>
  );
}

export function WatchlistSkeleton() {
  return (
    <div>
      <Bone className="h-4 w-32" />
      <div className="mt-6 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i} className={clsx(shimmer, 'h-[150px] p-4 md:p-5')}>
            <div className="flex items-center gap-3">
              <Bone className="size-10 shrink-0 rounded-xl" />
              <div>
                <Bone className="h-3.5 w-14" />
                <Bone className="mt-2 h-3 w-28" />
              </div>
            </div>
            <Bone className="mt-6 h-6 w-28" />
          </Card>
        ))}
      </div>
    </div>
  );
}

export function StarButtonSkeleton({
  variant = 'icon',
}: {
  variant?: 'icon' | 'pill';
}) {
  return variant === 'pill' ? (
    <div className="h-9 w-24 rounded-xl border border-border bg-surface/60" />
  ) : (
    <div className="size-8" />
  );
}

export function SignalsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Card className={clsx(shimmer, 'mt-4 p-5 md:p-6')}>
      <Bone className="h-4 w-32" />
      <Bone className="mt-2 h-3 w-64" />
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex gap-3">
            <Bone className="size-8 shrink-0 rounded-lg" />
            <div className="grow">
              <Bone className="h-3.5 w-40" />
              <Bone className="mt-2 h-3 w-56" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function MarketPickerSkeleton() {
  return (
    <div className="h-10 w-full rounded-xl border border-border bg-surface/70 sm:w-60" />
  );
}

export function ActivityFeedSkeleton() {
  return (
    <Card className={clsx(shimmer, 'p-5 md:p-6')}>
      <Bone className="h-4 w-28" />
      <Bone className="mt-2 h-3 w-40" />
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="mt-5 flex items-center gap-3">
          <Bone className="size-8 shrink-0 rounded-lg" />
          <div className="grow">
            <Bone className="h-3.5 w-28" />
            <Bone className="mt-2 h-3 w-20" />
          </div>
          <Bone className="h-3 w-12" />
        </div>
      ))}
    </Card>
  );
}
