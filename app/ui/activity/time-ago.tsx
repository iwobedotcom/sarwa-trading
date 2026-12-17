'use client';

import { useSyncExternalStore } from 'react';
import { intlLocale } from '@/app/lib/i18n/translate';
import { formatRelativeTime } from '@/app/lib/utils';
import { useI18n } from '@/app/ui/i18n-provider';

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
  const { locale } = useI18n();
  return (
    <time
      dateTime={new Date(at).toISOString()}
      title={new Date(at).toLocaleString(intlLocale(locale))}
      className="text-xs whitespace-nowrap text-subtle tabular-nums"
    >
      {formatRelativeTime(at, current, locale)}
    </time>
  );
}
