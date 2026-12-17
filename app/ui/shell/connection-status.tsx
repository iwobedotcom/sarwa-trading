'use client';

import { useFeedHealth, useFeedKind } from '@/app/lib/realtime/hooks';
import { useI18n } from '@/app/ui/i18n-provider';
import LiveIndicator from '@/app/ui/live-indicator';

export default function ConnectionStatus() {
  const { status, stale } = useFeedHealth();
  const kind = useFeedKind();
  const { t } = useI18n();
  const descriptions = {
    websocket: t.topBar.feedWebsocket,
    simulated: t.topBar.feedSimulated,
  };

  return (
    <div
      role="status"
      title={kind ? descriptions[kind] : undefined}
      className="flex items-center"
    >
      <span className="sr-only">{t.topBar.feedStatus}</span>
      <LiveIndicator status={status} stale={stale} />
    </div>
  );
}
