'use client';

import {
  ArrowsRightLeftIcon,
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  BoltIcon,
  ChartBarIcon,
  ChevronDoubleDownIcon,
  ChevronDoubleUpIcon,
} from '@heroicons/react/20/solid';
import clsx from 'clsx';
import Link from '@/app/ui/link';
import type { SignalInput } from '@/app/lib/data';
import type { Signal } from '@/app/lib/definitions';
import { describeSignal } from '@/app/lib/i18n/signals';
import { deriveSignals } from '@/app/lib/market/signals';
import { useQuotes } from '@/app/lib/realtime/hooks';
import { useI18n } from '@/app/ui/i18n-provider';

function iconFor(signal: Signal) {
  switch (signal.kind) {
    case 'range-high':
      return ArrowTrendingUpIcon;
    case 'range-low':
      return ArrowTrendingDownIcon;
    case 'big-move':
      return BoltIcon;
    case 'ma-cross':
      return ArrowsRightLeftIcon;
    case 'streak':
      return signal.direction === 'up'
        ? ChevronDoubleUpIcon
        : ChevronDoubleDownIcon;
    case 'volume':
      return ChartBarIcon;
  }
}

/**
 * Signals recomputed against live prices: facts come from the server, quotes from the
 * socket, so a breakout appears (or fades) the moment the price crosses the level.
 */
export default function LiveSignals({
  inputs,
  limit,
  showSymbol = false,
  empty,
  columns = 1,
}: {
  inputs: SignalInput[];
  limit: number;
  showSymbol?: boolean;
  empty: string;
  columns?: 1 | 3;
}) {
  const quotes = useQuotes(inputs.map((input) => input.quote));
  const { locale, t } = useI18n();
  const names = new Map(
    inputs.map((input) => [input.facts.symbol, input.name]),
  );
  const signals = inputs
    .flatMap((input, i) => deriveSignals(input.facts, quotes[i] ?? input.quote))
    .sort((a, b) => b.strength - a.strength)
    .slice(0, limit);

  if (signals.length === 0) {
    return (
      <p className="px-5 py-8 text-center text-sm text-muted md:px-6">
        {empty}
      </p>
    );
  }

  return (
    <ul
      className={clsx(
        'grid gap-1 p-2',
        columns === 3 && 'md:grid-cols-2 xl:grid-cols-3',
      )}
    >
      {signals.map((signal) => {
        const Icon = iconFor(signal);
        const { title, detail } = describeSignal(signal, locale, t.signals);
        return (
          <li
            key={signal.id}
            className="relative flex gap-3 rounded-xl px-3 py-3 transition-colors has-[a]:hover:bg-surface-raised/70 motion-safe:animate-enter"
          >
            <span
              className={clsx(
                'flex size-8 shrink-0 items-center justify-center rounded-lg',
                {
                  'bg-positive/12 text-positive': signal.direction === 'up',
                  'bg-negative/12 text-negative': signal.direction === 'down',
                  'bg-accent/12 text-accent': signal.direction === 'neutral',
                },
              )}
            >
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {showSymbol ? (
                  <Link
                    href={`/stocks/${signal.symbol}`}
                    className="font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus-ring"
                    title={names.get(signal.symbol)}
                  >
                    <bdi>{signal.symbol}</bdi>
                  </Link>
                ) : null}
                {showSymbol ? <span className="text-subtle"> · </span> : null}
                {title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {detail}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
