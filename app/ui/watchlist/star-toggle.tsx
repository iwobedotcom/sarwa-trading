import { fetchWatchlist } from '@/app/lib/data';
import StarButton from '@/app/ui/watchlist/star-button';

/** Server wrapper: reads whether the stock is starred, so the first paint is correct. */
export default async function StarToggle({
  symbol,
  variant,
}: {
  symbol: string;
  variant?: 'icon' | 'pill';
}) {
  const watchlist = await fetchWatchlist();
  return (
    <StarButton
      symbol={symbol}
      starred={watchlist.includes(symbol)}
      variant={variant}
    />
  );
}
