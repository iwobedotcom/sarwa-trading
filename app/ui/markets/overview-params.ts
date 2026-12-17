import type { MarketId } from '@/app/lib/definitions';
import { parseMarket } from '@/app/lib/utils';

// The overview's state lives in the URL: market, listing type, sector, search, sort and
// page. These helpers read it and build links that change one thing at a time.

export type SearchParams = Record<string, string | string[] | undefined>;
export type ListingType = 'all' | 'stock' | 'etf';
export type SortKey = 'symbol' | 'price' | 'change';
export type SortDir = 'asc' | 'desc';

export const PAGE_SIZE = 20;

export const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export function parseOverviewParams(params: SearchParams) {
  const market: MarketId = parseMarket(params.market);
  const typeParam = first(params.type);
  const type: ListingType =
    typeParam === 'stock' || typeParam === 'etf' ? typeParam : 'all';
  const sortParam = first(params.sort);
  const sort: SortKey =
    sortParam === 'price' || sortParam === 'change' ? sortParam : 'symbol';
  const dir: SortDir =
    first(params.dir) === 'desc' || (!params.dir && sort !== 'symbol')
      ? 'desc'
      : 'asc';
  return {
    market,
    type,
    sector: first(params.sector)?.trim() || undefined,
    query: (first(params.query) ?? '').trim().toLowerCase(),
    sort,
    dir,
    page: params.page,
  };
}

const DEFAULTS: Record<string, string> = {
  market: 'us',
  type: 'all',
  page: '1',
};

/**
 * Link to the overview with `changes` applied. Defaults are dropped so URLs stay short,
 * and anything that changes the result set sends you back to page 1.
 */
export function overviewHref(
  params: SearchParams,
  changes: Record<string, string | undefined>,
) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const v = first(value);
    if (v !== undefined) next.set(key, v);
  }
  if (!('page' in changes)) next.delete('page');
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || DEFAULTS[key] === value) next.delete(key);
    else next.set(key, value);
  }
  const search = next.toString();
  return search ? `/?${search}` : '/';
}
