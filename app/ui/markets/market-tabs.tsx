import { getMarket, markets } from '@/app/lib/market/markets';
import {
  overviewHref,
  parseOverviewParams,
  type SearchParams,
} from '@/app/ui/markets/overview-params';
import SegmentedControl from '@/app/ui/segmented-control';

export default async function MarketTabs({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { market } = parseOverviewParams(params);
  const current = getMarket(market);
  const currency =
    current.currency === 'GBX' ? 'pence (GBX)' : current.currency;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="-mx-1 max-w-full overflow-x-auto px-1 py-0.5">
        <SegmentedControl
          label="Market"
          segments={markets.map((m) => ({
            label: m.shortName,
            // A search carries across markets; filters and paging don't.
            href: overviewHref({ query: params.query }, { market: m.id }),
            active: m.id === market,
          }))}
        />
      </div>
      <p className="text-xs text-muted">
        {current.name} · {current.exchanges.join(', ')} · prices in {currency} ·
        simulated around the clock
      </p>
    </div>
  );
}
