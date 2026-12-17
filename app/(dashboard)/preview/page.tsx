// TEMPORARY design preview: shows the visual language with sample numbers so it can be
// reviewed before real features are built on it. Delete once the look is signed off.
import { StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import type { Metadata } from 'next';
import { Card, CardHeader, Eyebrow } from '@/app/ui/card';
import ChangeBadge from '@/app/ui/change-badge';
import IconButton from '@/app/ui/icon-button';
import LiveIndicator from '@/app/ui/live-indicator';
import PageHeader from '@/app/ui/page-header';
import SegmentedControl from '@/app/ui/segmented-control';
import Sparkline from '@/app/ui/sparkline';
import StockAvatar from '@/app/ui/stock-avatar';
import { formatCurrency, formatSignedCurrency } from '@/app/lib/utils';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';

export const metadata: Metadata = { title: 'Design preview' };

function walk(seed: number, length: number, drift: number) {
  let value = 100;
  let state = seed;
  return Array.from({ length }, () => {
    state = (state * 16807) % 2147483647;
    value += (state / 2147483647 - 0.5 + drift) * 2;
    return value;
  });
}

const stocks = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 231.42,
    change: 1.86,
    seed: 7,
    starred: true,
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corp.',
    price: 142.17,
    change: 3.21,
    seed: 11,
    starred: true,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    price: 438.9,
    change: -0.42,
    seed: 23,
    starred: false,
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    price: 251.05,
    change: -2.37,
    seed: 31,
    starred: false,
  },
  {
    symbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    price: 197.63,
    change: 0.74,
    seed: 43,
    starred: false,
  },
];

const ranges = ['1D', '1W', '1M', '1Y', 'ALL'];

export default function Page() {
  return (
    <>
      <PageHeader
        title="Market overview"
        description="Live prices across the market, updated in real time."
      >
        <SegmentedControl
          label="Period"
          segments={ranges.map((r) => ({
            label: r,
            href: '/preview',
            active: r === '1D',
          }))}
        />
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {[
          { label: 'S&P 500', value: '5,948.71', change: 0.84 },
          { label: 'Nasdaq 100', value: '21,187.40', change: 1.37 },
          { label: 'Advancers', value: '18 / 24', change: 2.1 },
          { label: 'Volatility', value: '14.82', change: -3.05 },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 md:p-5">
            <Eyebrow>{stat.label}</Eyebrow>
            <p className="mt-3 text-[22px] leading-none font-semibold tracking-tight tabular-nums md:text-[26px]">
              {stat.value}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted">
              <ChangeBadge percent={stat.change} size="sm" /> vs. yesterday
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 md:px-6 md:pt-6">
            <div className="flex items-center gap-3">
              <StockAvatar symbol="AAPL" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-semibold tracking-tight">
                    AAPL
                  </h2>
                  <LiveIndicator />
                </div>
                <p className="text-sm text-muted">Apple Inc. · NASDAQ</p>
              </div>
            </div>
            <SegmentedControl
              label="Chart type"
              size="sm"
              segments={[
                { label: 'Line', href: '/preview', active: true },
                { label: 'Candle', href: '/preview', active: false },
              ]}
            />
          </div>
          <div className="px-5 pt-4 md:px-6">
            <p className="text-[44px] leading-none font-semibold tracking-[-0.03em] tabular-nums md:text-[52px]">
              <LivePrice symbol="AAPL" />
            </p>
            <div className="mt-3 flex items-center gap-2.5 text-sm">
              <span className="font-medium text-positive tabular-nums">
                {formatSignedCurrency(4.23)}
              </span>
              <LiveChangeBadge symbol="AAPL" />
              <span className="text-muted">today</span>
            </div>
          </div>
          <div className="relative mt-6 h-64 border-t border-border">
            <div className="absolute inset-0 grid grid-rows-4" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="border-b border-dashed border-chart-grid"
                />
              ))}
            </div>
            <Sparkline
              points={walk(5, 90, 0.08)}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Top movers"
            description="Biggest moves today"
            action={
              <span className="text-sm font-medium text-accent">View all</span>
            }
          />
          <ul className="mt-3 px-2 pb-2">
            {stocks.map((stock) => (
              <li
                key={stock.symbol}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-raised/70"
              >
                <StockAvatar symbol={stock.symbol} size="sm" />
                <div className="min-w-0 grow">
                  <p className="text-sm font-semibold">{stock.symbol}</p>
                  <p className="truncate text-xs text-muted">{stock.name}</p>
                </div>
                <Sparkline
                  points={walk(stock.seed, 30, stock.change / 40)}
                  className="h-8 w-16 shrink-0"
                  filled={false}
                />
                <div className="w-24 shrink-0 text-right">
                  <p className="text-sm font-medium tabular-nums">
                    <LivePrice symbol={stock.symbol} />
                  </p>
                  <div className="mt-0.5 flex justify-end">
                    <LiveChangeBadge symbol={stock.symbol} size="sm" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title="Primitives"
          description="Building blocks for steps 5–7"
        />
        <div className="flex flex-wrap items-center gap-3 p-5 md:p-6">
          <LiveIndicator status="live" />
          <LiveIndicator status="reconnecting" />
          <LiveIndicator status="offline" />
          <ChangeBadge percent={2.41} />
          <ChangeBadge percent={-0.12} />
          <ChangeBadge percent={0} />
          <IconButton label="Add to watchlist">
            <StarIcon className="size-4.5" aria-hidden />
          </IconButton>
          <IconButton label="Remove from watchlist">
            <StarSolidIcon className="size-4.5 text-warning" aria-hidden />
          </IconButton>
          <span className="animate-flash-up rounded-md px-2 py-1 text-sm tabular-nums">
            {formatCurrency(142.17)}
          </span>
        </div>
      </Card>
    </>
  );
}
