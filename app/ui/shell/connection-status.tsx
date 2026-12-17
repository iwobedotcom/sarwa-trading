'use client';

import { useFeedHealth, useFeedKind } from '@/app/lib/realtime/hooks';
import LiveIndicator from '@/app/ui/live-indicator';

const descriptions = {
  websocket:
    'Streaming simulated prices from the market feed server over WebSocket.',
  simulated: 'Simulating prices in your browser (no feed server configured).',
};

export default function ConnectionStatus() {
  const { status, stale } = useFeedHealth();
  const kind = useFeedKind();

  return (
    <div
      role="status"
      title={kind ? descriptions[kind] : undefined}
      className="flex items-center"
    >
      <span className="sr-only">Price feed status:</span>
      <LiveIndicator status={status} stale={stale} />
    </div>
  );
}
