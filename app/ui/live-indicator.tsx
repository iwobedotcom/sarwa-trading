import clsx from 'clsx';
import type { ConnectionStatus } from '@/app/lib/definitions';

const labels: Record<ConnectionStatus, string> = {
  live: 'Live',
  connecting: 'Connecting',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
};

export default function LiveIndicator({
  status = 'live',
  stale = false,
}: {
  status?: ConnectionStatus;
  /** Connected but prices have stopped arriving. */
  stale?: boolean;
}) {
  const delayed = stale && status === 'live';
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-[0.08em] uppercase',
        {
          'border-positive/25 bg-positive/10 text-positive':
            status === 'live' && !delayed,
          'border-warning/25 bg-warning/10 text-warning':
            delayed || status === 'connecting' || status === 'reconnecting',
          'border-border bg-surface-raised text-muted': status === 'offline',
        },
      )}
    >
      <span className="relative flex size-1.5">
        {status === 'live' && !delayed ? (
          <span className="absolute inline-flex size-full rounded-full bg-current opacity-60 motion-safe:animate-ping" />
        ) : null}
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {delayed ? 'Delayed' : labels[status]}
    </span>
  );
}
