'use client';

import { StarIcon as StarOutline } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import clsx from 'clsx';
import { useOptimistic, useState, useTransition } from 'react';
import { setStarred } from '@/app/lib/actions';
import { fill } from '@/app/lib/i18n/translate';
import { announceWatchlistChange } from '@/app/lib/watchlist-sync';
import { useI18n } from '@/app/ui/i18n-provider';

/**
 * Stars or unstars a stock. The star flips immediately (optimistic); the Server Action
 * then re-renders the page, so every other star, list and count catches up in one trip.
 * If the action fails the star falls back to the server value and the failure is announced.
 */
export default function StarButton({
  symbol,
  starred,
  variant = 'icon',
  className,
}: {
  symbol: string;
  starred: boolean;
  variant?: 'icon' | 'pill';
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(starred);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { t } = useI18n();

  function toggle() {
    const next = !optimistic;
    setError(null);
    startTransition(async () => {
      setOptimistic(next);
      const result = await setStarred(symbol, next);
      if (result.ok) announceWatchlistChange({ symbol, starred: next });
      else setError(t.watchlist[result.error]);
    });
  }

  const Icon = optimistic ? StarSolid : StarOutline;
  const label = fill(t.watchlist.watch, { symbol });

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={optimistic}
        aria-label={label}
        title={optimistic ? t.watchlist.remove : t.watchlist.add}
        className={clsx(
          'relative z-10 inline-flex shrink-0 items-center justify-center transition-all active:scale-90',
          variant === 'icon'
            ? 'size-8 rounded-lg hover:bg-surface-raised'
            : 'h-9 gap-1.5 rounded-xl border px-3 text-[13px] font-medium',
          variant === 'pill' &&
            (optimistic
              ? 'border-accent/40 bg-accent/12 text-accent hover:bg-accent/18'
              : 'border-border bg-surface/60 text-muted hover:border-border-strong hover:text-foreground'),
          variant === 'icon' &&
            (optimistic ? 'text-accent' : 'text-subtle hover:text-foreground'),
          className,
        )}
      >
        <Icon
          aria-hidden
          className={clsx(
            variant === 'icon' ? 'size-4.5' : 'size-4',
            optimistic && 'motion-safe:animate-pop',
          )}
        />
        {variant === 'pill' ? (
          <span aria-hidden>
            {optimistic ? t.watchlist.watchingPill : t.watchlist.watchPill}
          </span>
        ) : null}
      </button>
      {error ? (
        <span role="status" className="sr-only">
          {error}
        </span>
      ) : null}
    </>
  );
}
