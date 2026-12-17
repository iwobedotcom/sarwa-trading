import clsx from 'clsx';
import { getInstrument } from '@/app/lib/market/instruments';

/** Tokyo and Riyadh tickers are numbers, so those use the company's initial instead. */
const monogram = (symbol: string) =>
  /^[0-9]/.test(symbol)
    ? (getInstrument(symbol)?.name.charAt(0) ?? symbol.charAt(0))
    : symbol.charAt(0);

/** Monogram tile for a ticker, so we don't ship third-party company logos. */
export default function StockAvatar({
  symbol,
  size = 'md',
}: {
  symbol: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <span
      aria-hidden
      className={clsx(
        'flex shrink-0 items-center justify-center border border-border bg-linear-to-b from-surface-raised to-surface font-semibold tracking-tight text-foreground shadow-card',
        {
          'size-8 rounded-lg text-xs': size === 'sm',
          'size-10 rounded-xl text-sm': size === 'md',
          'size-12 rounded-2xl text-base': size === 'lg',
        },
      )}
    >
      {monogram(symbol)}
    </span>
  );
}
