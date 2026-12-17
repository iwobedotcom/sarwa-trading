'use client';

import { ExclamationTriangleIcon } from '@heroicons/react/20/solid';
import { useEffect } from 'react';
import type { FeedHealth } from '@/app/lib/realtime/price-store';
import { useFeedHealth } from '@/app/lib/realtime/hooks';
import { formatTime } from '@/app/lib/utils';

function message({ status, asOf }: FeedHealth) {
  const since = asOf
    ? ` Showing prices as of ${formatTime(asOf)}.`
    : ' Showing prices from when the page loaded.';
  if (status === 'offline')
    return `You're offline, so live prices are paused.${since}`;
  if (status === 'reconnecting')
    return `Lost the connection to the price feed. Reconnecting…${since}`;
  return `Prices are delayed: the feed has stopped sending updates.${since}`;
}

/**
 * Tells people when the prices in front of them are no longer live, and flags the page
 * so every live value dims (see the `stale:` variant in global.css) without re-rendering.
 */
export default function FeedHealthBanner() {
  const health = useFeedHealth();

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
          <p>{message(health)}</p>
        </div>
      ) : null}
    </div>
  );
}
