import { fetchWatchlist } from '@/app/lib/data';

export default async function WatchlistCount() {
  const { length } = await fetchWatchlist();
  if (length === 0) return null;
  return (
    <span className="ml-auto rounded-md bg-surface-raised px-1.5 py-0.5 text-[11px] font-medium text-muted tabular-nums">
      {length}
      <span className="sr-only"> starred</span>
    </span>
  );
}
