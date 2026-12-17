'use client';

import clsx from 'clsx';
import Link from '@/app/ui/link';
import type { Quote } from '@/app/lib/definitions';
import { useQuotes } from '@/app/lib/realtime/hooks';
import { formatPrice } from '@/app/lib/market/format';
import { Card, Eyebrow } from '@/app/ui/card';
import ChangeBadge from '@/app/ui/change-badge';
import { fill } from '@/app/lib/i18n/translate';
import { useI18n } from '@/app/ui/i18n-provider';

function Stat({
  label,
  children,
  footer,
  fitChars,
}: {
  label: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  /** Text length to fit on one line: long values shrink to the card's width. */
  fitChars?: number;
}) {
  return (
    <Card className="@container flex min-w-0 flex-col p-4 md:p-5">
      <Eyebrow>{label}</Eyebrow>
      <div
        // A semibold capital is about 0.66em wide, so 150cqi / chars fills the card.
        style={
          fitChars
            ? ({ '--chars': fitChars } as React.CSSProperties)
            : undefined
        }
        className={clsx(
          'mt-3 leading-none font-semibold tracking-tight tabular-nums',
          fitChars
            ? 'text-[min(22px,calc(150cqi/var(--chars)))] md:text-[min(26px,calc(150cqi/var(--chars)))]'
            : 'text-[22px] md:text-[26px]',
        )}
      >
        {children}
      </div>
      <div className="mt-3 flex min-h-6 items-center gap-2 text-xs text-muted">
        {footer}
      </div>
    </Card>
  );
}

function Mover({ quote, label }: { quote: Quote; label: string }) {
  return (
    <Stat
      label={label}
      fitChars={quote.symbol.length}
      footer={
        <>
          <ChangeBadge percent={quote.changePercent} size="sm" />
          <span className="tabular-nums">
            {formatPrice(quote.symbol, quote.price)}
          </span>
        </>
      }
    >
      <Link
        href={`/stocks/${quote.symbol}`}
        title={quote.symbol}
        className="block truncate rounded-sm transition-colors hover:text-accent"
      >
        <bdi>{quote.symbol}</bdi>
      </Link>
    </Stat>
  );
}

/** Live market breadth: advancers vs decliners, the average move and the day's extremes. */
export default function MarketBreadth({ initial }: { initial: Quote[] }) {
  const quotes = useQuotes(initial);
  const { t } = useI18n();
  if (quotes.length === 0) return null;

  const advancers = quotes.filter((q) => q.changePercent > 0).length;
  const decliners = quotes.filter((q) => q.changePercent < 0).length;
  const average =
    quotes.reduce((sum, q) => sum + q.changePercent, 0) / quotes.length;
  const sorted = [...quotes].sort((a, b) => b.changePercent - a.changePercent);
  const advancingShare = (advancers / quotes.length) * 100;

  return (
    <div className="mt-4 grid grid-cols-2 gap-3 transition-opacity md:gap-4 xl:grid-cols-4 stale:opacity-60">
      <Stat
        label={t.overview.breadth}
        footer={
          <div
            className="flex h-1.5 w-full overflow-hidden rounded-full bg-negative/70"
            role="img"
            aria-label={fill(t.overview.advancing, {
              up: advancers,
              down: decliners,
            })}
          >
            <div
              className="h-full rounded-full bg-positive transition-[width] duration-700"
              style={{ width: `${advancingShare}%` }}
            />
          </div>
        }
      >
        {advancers}
        <span className="text-base font-medium text-muted">
          {' '}
          {fill(t.overview.up, { count: quotes.length })}
        </span>
      </Stat>
      <Stat
        label={t.overview.averageMove}
        footer={
          <span>
            {fill(t.overview.acrossListings, { count: quotes.length })}
          </span>
        }
      >
        <ChangeBadge percent={Math.round(average * 100) / 100} />
      </Stat>
      <Mover label={t.overview.topGainer} quote={sorted[0]!} />
      <Mover label={t.overview.topLoser} quote={sorted.at(-1)!} />
    </div>
  );
}
