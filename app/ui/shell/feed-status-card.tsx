'use client';

import { SignalIcon } from '@heroicons/react/24/outline';
import { useConnectionStatus, useFeedKind } from '@/app/lib/realtime/hooks';

const statusText = {
  connecting: 'Connecting to the price feed…',
  live: 'Prices update every second.',
  reconnecting: 'Connection lost. Reconnecting…',
  offline: 'You are offline. Prices are paused.',
};

/** Explains where prices come from, so nobody mistakes the simulation for real quotes. */
export default function FeedStatusCard() {
  const status = useConnectionStatus();
  const kind = useFeedKind();

  return (
    <div className="rounded-2xl border border-border surface-card p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <SignalIcon className="size-4.5 text-accent" aria-hidden />
        Simulated market
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        {statusText[status]}{' '}
        {kind === 'websocket'
          ? 'Streamed over WebSocket from the mock feed server.'
          : kind === 'simulated'
            ? 'Generated in your browser by the same engine.'
            : null}{' '}
        Every market trades around the clock here.
      </p>
    </div>
  );
}
