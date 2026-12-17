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
