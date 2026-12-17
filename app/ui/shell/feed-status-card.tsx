'use client';

import { SignalIcon } from '@heroicons/react/24/outline';
import { useConnectionStatus, useFeedSource } from '@/app/lib/realtime/hooks';
import { useI18n } from '@/app/ui/i18n-provider';

/** Explains where prices come from, so nobody mistakes the simulation for real quotes. */
export default function FeedStatusCard() {
  const status = useConnectionStatus();
  const source = useFeedSource();
  const { t } = useI18n();

  return (
    <div className="rounded-2xl border border-border surface-card p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <SignalIcon className="size-4.5 text-accent" aria-hidden />
        {t.feedCard.title}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        {t.feedCard[status]} {source ? `${t.feedCard[source]} ` : null}
        {t.feedCard.aroundTheClock}
      </p>
    </div>
  );
}
