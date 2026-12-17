import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from '@/app/ui/link';
import {
  fetchMarketRows,
  fetchWatchlist,
  type MarketRow,
} from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import { fill, isolate, plural } from '@/app/lib/i18n/translate';
import { parsePage } from '@/app/lib/utils';
import { Card, CardHeader } from '@/app/ui/card';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';
import {
  overviewHref,
  PAGE_SIZE,
  parseOverviewParams,
  type ListingType,
  type SearchParams,
  type SortDir,
  type SortKey,
} from '@/app/ui/markets/overview-params';
import SectorFilter from '@/app/ui/markets/sector-filter';
import Flag from '@/app/ui/flag';
import Pagination from '@/app/ui/pagination';
import SegmentedControl from '@/app/ui/segmented-control';
import Sparkline from '@/app/ui/sparkline';
import StockAvatar from '@/app/ui/stock-avatar';
import StarButton from '@/app/ui/watchlist/star-button';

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
  align = 'start',
  className,
}: {
  label: string;
  column: SortKey;
  current: { sort: SortKey; dir: SortDir };
  params: SearchParams;
  align?: 'start' | 'end';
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
  const href = overviewHref(params, { sort: column, dir: nextDir });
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
          align === 'end' && 'flex-row-reverse',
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
  const params = await searchParams;
  const { market, type, sector, query, sort, dir, page } =
    parseOverviewParams(params);
  const [rows, watchlist, { locale, t }] = await Promise.all([
    fetchMarketRows(market),
    fetchWatchlist(),
    getI18n(),
  ]);

  const hasEtfs = rows.some((row) => row.instrument.assetClass === 'etf');
  const ofType = rows.filter(
    (row) => type === 'all' || row.instrument.assetClass === type,
  );
  const sectors = [
    ...new Set(ofType.map((row) => row.instrument.sector)),
  ].sort();
  const matching = ofType
    .filter(
      ({ instrument }) =>
        (!sector || instrument.sector === sector) &&
        (!query ||
          instrument.symbol.toLowerCase().includes(query) ||
          instrument.name.toLowerCase().includes(query)),
    )
    .sort((a, b) => sorters[sort](a, b) * (dir === 'asc' ? 1 : -1));

  const totalPages = Math.ceil(matching.length / PAGE_SIZE);
  const currentPage = parsePage(page, totalPages);
  const from = (currentPage - 1) * PAGE_SIZE;
  // Only this page renders, so only these rows subscribe to live prices.
  const visible = matching.slice(from, from + PAGE_SIZE);
  const filtered = Boolean(query || sector);
  const nounForms =
    t.table.count[
      type === 'etf' ? 'etfs' : type === 'stock' ? 'stocks' : 'listings'
    ];
  const counted = (count: number) => plural(locale, nounForms, count);
  const sectorName = sector ? (t.sectors[sector] ?? sector) : undefined;
  const summary = [
    matching.length === 0
      ? t.table.noneMatch
      : filtered
        ? fill(t.table.matching, {
            matching: matching.length,
            total: counted(ofType.length),
          })
        : counted(ofType.length),
    totalPages > 1
      ? fill(t.table.showing, { from: from + 1, to: from + visible.length })
      : null,
    matching.length > 0 ? t.table.live : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card className="mt-4">
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Flag market={market} />
            {t.markets[market]}
          </span>
        }
        description={summary}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            {hasEtfs ? (
              <SegmentedControl
                label={t.table.listingType}
                size="sm"
                segments={(['all', 'stock', 'etf'] as ListingType[]).map(
                  (option) => ({
                    label:
                      option === 'all'
                        ? t.table.all
                        : option === 'stock'
                          ? t.table.stocks
                          : t.table.etfs,
                    href: overviewHref(params, {
                      type: option,
                      sector: undefined,
                    }),
                    active: option === type,
                  }),
                )}
              />
            ) : null}
            <SectorFilter
              sectors={sectors.map((value) => ({
                value,
                label: t.sectors[value] ?? value,
              }))}
            />
          </div>
        }
      />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <MagnifyingGlassIcon className="size-8 text-subtle" aria-hidden />
          <p className="font-medium">
            {query
              ? fill(
                  sectorName ? t.table.noMatchQueryIn : t.table.noMatchQuery,
                  {
                    query,
                    sector: sectorName ?? '',
                  },
                )
              : sectorName
                ? fill(t.table.emptyIn, { sector: sectorName })
                : t.table.emptyMarket}
          </p>
          <p className="text-sm text-muted">
            {fill(t.table.tryAnother, {
              symbol: isolate(rows[0]?.instrument.symbol ?? 'AAPL'),
            })}
          </p>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto px-2 pb-2">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <caption className="sr-only">
              {fill(t.table.caption, { market: t.markets[market] })}
            </caption>
            <thead className="text-start text-xs text-muted">
              <tr>
                <th scope="col" className="w-10 py-2.5 ps-2">
                  <span className="sr-only">{t.table.watchlist}</span>
                </th>
                <SortHeader
                  label={t.table.name}
                  column="symbol"
                  current={{ sort, dir }}
                  params={params}
                  className="ps-1"
                />
                <th
                  scope="col"
                  className="hidden px-3 py-2.5 font-medium lg:table-cell"
                >
                  {t.table.sector}
                </th>
                <th
                  scope="col"
                  className="hidden px-3 py-2.5 font-medium sm:table-cell"
                >
                  <span className="sr-only">{t.table.last24h}</span>
                  <span aria-hidden>24h</span>
                </th>
                <SortHeader
                  label={t.table.price}
                  column="price"
                  current={{ sort, dir }}
                  params={params}
                  align="end"
                  className="pe-4 text-end sm:pe-3"
                />
                <SortHeader
                  label={t.table.change}
                  column="change"
                  current={{ sort, dir }}
                  params={params}
                  align="end"
                  className="hidden pe-4 text-end sm:table-cell"
                />
              </tr>
            </thead>
            <tbody>
              {visible.map(({ instrument, quote, sparkline }) => (
                <tr
                  key={instrument.symbol}
                  className="group relative transition-colors hover:bg-surface-raised/60 [&>td]:border-t [&>td]:border-border [&>td:first-child]:rounded-s-xl [&>td:last-child]:rounded-e-xl"
                >
                  <td className="py-3 ps-2">
                    <StarButton
                      symbol={instrument.symbol}
                      starred={watchlist.includes(instrument.symbol)}
                    />
                  </td>
                  <td className="py-3 ps-1 pe-3">
                    <div className="flex items-center gap-3">
                      <StockAvatar symbol={instrument.symbol} size="sm" />
                      <div className="min-w-0">
                        <Link
                          href={`/stocks/${instrument.symbol}`}
                          className="font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus-ring"
                        >
                          <bdi>{instrument.symbol}</bdi>
                        </Link>
                        <p className="max-w-48 truncate text-xs text-muted">
                          {instrument.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3 text-muted lg:table-cell">
                    {t.sectors[instrument.sector] ?? instrument.sector}
                  </td>
                  <td className="hidden px-3 py-3 sm:table-cell">
                    <Sparkline points={sparkline} className="h-8 w-24" />
                  </td>
                  <td className="py-3 ps-3 pe-4 text-end font-medium sm:pe-3">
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
                  <td className="hidden py-3 ps-3 pe-4 text-end sm:table-cell">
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
          <div className="flex justify-center px-2 pt-3 pb-2">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              hrefFor={(n) => overviewHref(params, { page: String(n) })}
            />
          </div>
        </div>
      )}
    </Card>
  );
}
