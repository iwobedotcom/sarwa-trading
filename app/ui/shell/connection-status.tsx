'use client';

import { useFeedHealth, useFeedSource } from '@/app/lib/realtime/hooks';
import { useI18n } from '@/app/ui/i18n-provider';
import LiveIndicator from '@/app/ui/live-indicator';

export default function ConnectionStatus() {
  const { status, stale } = useFeedHealth();
  const source = useFeedSource();
  const { t } = useI18n();
  const descriptions = {
    websocket: t.topBar.feedWebsocket,
    simulated: t.topBar.feedSimulated,
    fallback: t.topBar.feedFallback,
  };

  return (
    <div
      role="status"
      title={source ? descriptions[source] : undefined}
      className="flex items-center"
    >
      <span className="sr-only">{t.topBar.feedStatus}</span>
      <LiveIndicator status={status} stale={stale} />
    </div>
  );
}
