import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
} from '@heroicons/react/16/solid';
import clsx from 'clsx';
import { directionOf, formatPercent } from '@/app/lib/utils';

export default function ChangeBadge({
  percent,
  size = 'md',
}: {
  percent: number;
  size?: 'sm' | 'md';
}) {
  const direction = directionOf(percent);
  const Icon = direction === 'down' ? ArrowDownRightIcon : ArrowUpRightIcon;

  return (
    // Always left-to-right: in Arabic text a leading "-" or "+" would otherwise move
    // to the far side of the number.
    <span
      dir="ltr"
      className={clsx(
        'inline-flex items-center gap-0.5 rounded-md font-medium tabular-nums',
        size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-[13px]',
        {
          'bg-positive/12 text-positive': direction === 'up',
          'bg-negative/12 text-negative': direction === 'down',
          'bg-surface-raised text-muted': direction === 'flat',
        },
      )}
    >
      {direction !== 'flat' ? (
        <Icon className="size-3.5 shrink-0" aria-hidden />
      ) : null}
      {formatPercent(percent)}
    </span>
  );
}
