import clsx from 'clsx';
import { AE, GB, IN, JP, SA, US } from 'country-flag-icons/react/3x2';
import type { MarketId } from '@/app/lib/definitions';

// SVG flags: emoji flags don't render on Windows, which shows letter pairs instead.
const FLAGS = { us: US, ae: AE, sa: SA, in: IN, gb: GB, jp: JP } as const;

/** Decorative: the market's name is always shown or announced alongside it. */
export default function Flag({
  market,
  className,
}: {
  market: MarketId;
  className?: string;
}) {
  const Svg = FLAGS[market];
  return (
    <Svg
      aria-hidden
      className={clsx(
        'h-3.5 w-[21px] shrink-0 rounded-[3px] shadow-[0_0_0_1px_var(--border)]',
        className,
      )}
    />
  );
}
