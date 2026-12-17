'use client';

import clsx from 'clsx';
import type { Quote } from '@/app/lib/definitions';
import { useQuote } from '@/app/lib/realtime/hooks';
import { formatPrice } from '@/app/lib/market/format';
import ChangeBadge from '@/app/ui/change-badge';

/** Live price that flashes green/red on each move. */
export function LivePrice({
  symbol,
  initial,
  className,
}: {
  symbol: string;
  initial?: Quote;
  className?: string;
}) {
  const entry = useQuote(symbol, initial);
  if (!entry) {
    return (
      <span className={clsx('text-subtle tabular-nums', className)}>—</span>
    );
  }

  const { quote, direction } = entry;
  return (
    <span
      // A new key on each move restarts the flash animation.
      key={direction === 'flat' ? 'flat' : quote.timestamp}
      className={clsx(
        '-mx-1 rounded-md px-1 tabular-nums transition-opacity stale:opacity-45',
        {
          'motion-safe:animate-flash-up': direction === 'up',
          'motion-safe:animate-flash-down': direction === 'down',
        },
        className,
      )}
    >
      {formatPrice(symbol, quote.price)}
    </span>
  );
}

/** Live 24h change, as a tinted badge. */
export function LiveChangeBadge({
  symbol,
  initial,
  size,
}: {
  symbol: string;
  initial?: Quote;
  size?: 'sm' | 'md';
}) {
  const entry = useQuote(symbol, initial);
  if (!entry) return null;
  return (
    <span className="inline-flex transition-opacity stale:opacity-45">
      <ChangeBadge percent={entry.quote.changePercent} size={size} />
    </span>
  );
}
