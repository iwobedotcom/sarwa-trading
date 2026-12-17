import { fetchWatchlist } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';

export default async function WatchlistCount() {
  const [{ length }, { t }] = await Promise.all([fetchWatchlist(), getI18n()]);
  if (length === 0) return null;
  return (
    <span className="ms-auto rounded-md bg-surface-raised px-1.5 py-0.5 text-[11px] font-medium text-muted tabular-nums">
      {length}
      <span className="sr-only"> {t.nav.starredCount}</span>
    </span>
  );
}
