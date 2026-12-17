'use client';

import { useSyncExternalStore } from 'react';
import { formatRelativeTime } from '@/app/lib/utils';

const TICK_MS = 30_000;

const subscribe = (onTick: () => void) => {
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
};
// Rounded, so the snapshot stays the same between ticks.
const getNow = () => Math.floor(Date.now() / TICK_MS) * TICK_MS;

/**
 * "5 min ago" that keeps itself current. The first render uses the server's request
 * time so it matches the HTML, then switches to the browser's clock.
 */
export default function TimeAgo({ at, now }: { at: number; now: number }) {
  const current = useSyncExternalStore(subscribe, getNow, () => now);
  return (
    <time
      dateTime={new Date(at).toISOString()}
      title={new Date(at).toLocaleString()}
      className="text-xs whitespace-nowrap text-subtle tabular-nums"
    >
      {formatRelativeTime(at, current)}
    </time>
  );
}
