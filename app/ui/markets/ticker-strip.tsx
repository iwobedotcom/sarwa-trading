'use client';

import clsx from 'clsx';
import Link from '@/app/ui/link';
import type { Quote } from '@/app/lib/definitions';
import { useQuotes } from '@/app/lib/realtime/hooks';
import { formatPrice } from '@/app/lib/market/format';
import { directionOf, formatPercent } from '@/app/lib/utils';
import { useI18n } from '@/app/ui/i18n-provider';

function TickerItems({ quotes }: { quotes: Quote[] }) {
  return quotes.map((quote) => {
    const direction = directionOf(quote.changePercent);
    return (
      <li key={quote.symbol} className="shrink-0">
        <Link
          href={`/stocks/${quote.symbol}`}
          className="flex h-12 items-center gap-2.5 px-5 text-sm transition-colors hover:bg-surface-raised/60"
        >
          <span className="font-semibold">{quote.symbol}</span>
          <span className="text-muted tabular-nums">
            {formatPrice(quote.symbol, quote.price)}
          </span>
          <span
            className={clsx('font-medium tabular-nums', {
              'text-positive': direction === 'up',
              'text-negative': direction === 'down',
              'text-muted': direction === 'flat',
            })}
          >
            {formatPercent(quote.changePercent)}
          </span>
        </Link>
      </li>
    );
  });
}

/** Continuously scrolling strip of live prices. Pauses on hover; static under reduced motion. */
export default function TickerStrip({ initial }: { initial: Quote[] }) {
  const quotes = useQuotes(initial);
  const { t } = useI18n();

  return (
    <section
      aria-label={t.overview.ticker}
      // The marquee scrolls left to right like a tape in every language.
      dir="ltr"
      className="group overflow-hidden rounded-2xl border border-border surface-card mask-x-from-94% mask-x-to-100% motion-reduce:overflow-x-auto"
    >
      <div className="flex w-max transition-opacity group-hover:[animation-play-state:paused] motion-safe:animate-marquee stale:opacity-45">
        <ul className="flex divide-x divide-border">
          <TickerItems quotes={quotes} />
        </ul>
        {/* Second copy makes the loop seamless; hidden from assistive tech and from tab order. */}
        <ul
          className="flex divide-x divide-border border-l border-border motion-reduce:hidden"
          aria-hidden
          inert
        >
          <TickerItems quotes={quotes} />
        </ul>
      </div>
    </section>
  );
}
