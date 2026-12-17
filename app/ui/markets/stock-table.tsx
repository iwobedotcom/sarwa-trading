import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from 'next/link';
import {
  fetchMarketSnapshot,
  fetchWatchlist,
  type MarketRow,
} from '@/app/lib/data';
import { Card, CardHeader } from '@/app/ui/card';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';
import Sparkline from '@/app/ui/sparkline';
import StockAvatar from '@/app/ui/stock-avatar';
import StarButton from '@/app/ui/watchlist/star-button';

type SearchParams = Record<string, string | string[] | undefined>;
type SortKey = 'symbol' | 'price' | 'change';
type SortDir = 'asc' | 'desc';

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

function parseParams(params: SearchParams) {
  const sortParam = first(params.sort);
  const sort: SortKey =
    sortParam === 'price' || sortParam === 'change' ? sortParam : 'symbol';
  const dir: SortDir =
    first(params.dir) === 'desc' || (!params.dir && sort !== 'symbol')
      ? 'desc'
      : 'asc';
  const query = (first(params.query) ?? '').trim().toLowerCase();
  return { sort, dir, query };
}

const sorters: Record<SortKey, (a: MarketRow, b: MarketRow) => number> = {
  symbol: (a, b) => a.instrument.symbol.localeCompare(b.instrument.symbol),
  price: (a, b) => a.quote.price - b.quote.price,
  change: (a, b) => a.quote.changePercent - b.quote.changePercent,
};

function SortHeader({
  label,
  column,
  current,
  params,
  align = 'left',
  className,
}: {
  label: string;
  column: SortKey;
  current: { sort: SortKey; dir: SortDir };
  params: SearchParams;
  align?: 'left' | 'right';
  className?: string;
}) {
  const active = current.sort === column;
  const nextDir: SortDir = active
    ? current.dir === 'asc'
      ? 'desc'
      : 'asc'
    : column === 'symbol'
      ? 'asc'
      : 'desc';
  const query = first(params.query);
  const href = `?${new URLSearchParams({
    ...(query ? { query } : {}),
    sort: column,
    dir: nextDir,
  })}`;
  const Icon =
    active && current.dir === 'asc' ? ChevronUpIcon : ChevronDownIcon;

  return (
    <th
      scope="col"
      aria-sort={
        active ? (current.dir === 'asc' ? 'ascending' : 'descending') : 'none'
      }
      className={clsx('px-3 py-2.5 font-medium', className)}
    >
      <Link
        href={href}
        scroll={false}
        replace
        className={clsx(
          'inline-flex items-center gap-1 rounded-sm transition-colors hover:text-foreground',
          align === 'right' && 'flex-row-reverse',
          active && 'text-foreground',
        )}
      >
        {label}
        <Icon
          className={clsx('size-3.5', !active && 'opacity-0')}
          aria-hidden
        />
      </Link>
    </th>
  );
}

export default async function StockTable({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, rows, watchlist] = await Promise.all([
    searchParams,
    fetchMarketSnapshot(),
    fetchWatchlist(),
  ]);
  const { sort, dir, query } = parseParams(params);

  const visible = rows
    .filter(
      ({ instrument }) =>
        !query ||
        instrument.symbol.toLowerCase().includes(query) ||
        instrument.name.toLowerCase().includes(query),
    )
    .sort((a, b) => sorters[sort](a, b) * (dir === 'asc' ? 1 : -1));

  return (
    <Card className="mt-4">
      <CardHeader
        title="All stocks"
        description={
          query
            ? `${visible.length} of ${rows.length} match “${query}”`
            : `${rows.length} stocks · prices update live`
        }
      />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <MagnifyingGlassIcon className="size-8 text-subtle" aria-hidden />
          <p className="font-medium">No stocks match “{query}”</p>
          <p className="text-sm text-muted">
            Try a ticker like AAPL or a company name.
          </p>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto px-2 pb-2">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <caption className="sr-only">
              Stocks with live prices, sortable by column
            </caption>
            <thead className="text-left text-xs text-muted">
              <tr>
                <th scope="col" className="w-10 py-2.5 pl-2">
                  <span className="sr-only">Watchlist</span>
                </th>
                <SortHeader
                  label="Name"
                  column="symbol"
                  current={{ sort, dir }}
                  params={params}
                  className="pl-1"
                />
                <th
                  scope="col"
                  className="hidden px-3 py-2.5 font-medium lg:table-cell"
                >
                  Sector
                </th>
                <th
                  scope="col"
                  className="hidden px-3 py-2.5 font-medium sm:table-cell"
                >
                  <span className="sr-only">Last 24 hours</span>
                  <span aria-hidden>24h</span>
                </th>
                <SortHeader
                  label="Price"
                  column="price"
                  current={{ sort, dir }}
                  params={params}
                  align="right"
                  className="pr-4 text-right sm:pr-3"
                />
                <SortHeader
                  label="24h change"
                  column="change"
                  current={{ sort, dir }}
                  params={params}
                  align="right"
                  className="hidden pr-4 text-right sm:table-cell"
                />
              </tr>
            </thead>
            <tbody>
              {visible.map(({ instrument, quote, sparkline }) => (
                <tr
                  key={instrument.symbol}
                  className="group relative transition-colors hover:bg-surface-raised/60 [&>td]:border-t [&>td]:border-border [&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl"
                >
                  <td className="py-3 pl-2">
                    <StarButton
                      symbol={instrument.symbol}
                      starred={watchlist.includes(instrument.symbol)}
                    />
                  </td>
                  <td className="py-3 pr-3 pl-1">
                    <div className="flex items-center gap-3">
                      <StockAvatar symbol={instrument.symbol} size="sm" />
                      <div className="min-w-0">
                        <Link
                          href={`/stocks/${instrument.symbol}`}
                          className="font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus-ring"
                        >
                          {instrument.symbol}
                        </Link>
                        <p className="max-w-48 truncate text-xs text-muted">
                          {instrument.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3 text-muted lg:table-cell">
                    {instrument.sector}
                  </td>
                  <td className="hidden px-3 py-3 sm:table-cell">
                    <Sparkline points={sparkline} className="h-8 w-24" />
                  </td>
                  <td className="py-3 pr-4 pl-3 text-right font-medium sm:pr-3">
                    <LivePrice symbol={instrument.symbol} initial={quote} />
                    {/* On phones the change sits under the price instead of in its own column. */}
                    <div className="mt-1 flex justify-end sm:hidden">
                      <LiveChangeBadge
                        symbol={instrument.symbol}
                        initial={quote}
                        size="sm"
                      />
                    </div>
                  </td>
                  <td className="hidden py-3 pr-4 pl-3 text-right sm:table-cell">
                    <LiveChangeBadge
                      symbol={instrument.symbol}
                      initial={quote}
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
