'use client';

import { ExclamationTriangleIcon } from '@heroicons/react/20/solid';
import { useEffect } from 'react';
import type { FeedHealth } from '@/app/lib/realtime/price-store';
import { useFeedHealth } from '@/app/lib/realtime/hooks';
import type { Dictionary } from '@/app/lib/i18n/dictionaries';
import { fill } from '@/app/lib/i18n/translate';
import { formatTime } from '@/app/lib/utils';
import { useI18n } from '@/app/ui/i18n-provider';

function message({ status, asOf }: FeedHealth, t: Dictionary['feedBanner']) {
  const since = asOf ? fill(t.asOf, { time: formatTime(asOf) }) : t.sinceLoad;
  const what =
    status === 'offline'
      ? t.offline
      : status === 'reconnecting'
        ? t.reconnecting
        : t.stale;
  return `${what} ${since}`;
}

/**
 * Tells people when the prices in front of them are no longer live, and flags the page
 * so every live value dims (see the `stale:` variant in global.css) without re-rendering.
 */
export default function FeedHealthBanner() {
  const health = useFeedHealth();
  const { t } = useI18n();

  useEffect(() => {
    document.documentElement.dataset.feed = health.stale ? 'stale' : 'fresh';
  }, [health.stale]);

  return (
    // Always mounted so screen readers pick up the message when it appears.
    <div role="status" className="sticky top-16 z-10">
      {health.stale ? (
        <div className="flex items-center gap-2.5 border-b border-warning/25 bg-warning/10 px-4 py-2.5 text-sm text-foreground backdrop-blur-xl md:px-8">
          <ExclamationTriangleIcon
            className="size-4.5 shrink-0 text-warning"
            aria-hidden
          />
          <p>{message(health, t.feedBanner)}</p>
        </div>
      ) : null}
    </div>
  );
}
