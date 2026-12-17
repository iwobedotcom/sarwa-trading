import { markets } from '@/app/lib/market/markets';
import MarketSelect from '@/app/ui/markets/market-select';
import {
  overviewHref,
  parseOverviewParams,
  type SearchParams,
} from '@/app/ui/markets/overview-params';

const currencyLabel = (currency: string) =>
  currency === 'GBX' ? 'GBP (pence)' : currency;

/** Server half of the market picker: works out the current market and each option's link. */
export default async function MarketPicker({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { market } = parseOverviewParams(params);

  return (
    <MarketSelect
      current={market}
      options={markets.map((m) => ({
        id: m.id,
        name: m.name,
        detail: `${m.exchanges.join(', ')} · ${currencyLabel(m.currency)}`,
        // A search carries across markets; filters and paging don't.
        href: overviewHref({ query: params.query }, { market: m.id }),
      }))}
    />
  );
}
