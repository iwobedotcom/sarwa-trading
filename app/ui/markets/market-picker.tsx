import { getI18n } from '@/app/lib/i18n/server';
import { markets } from '@/app/lib/market/markets';
import DropdownMenu from '@/app/ui/dropdown-menu';
import Flag from '@/app/ui/flag';
import {
  overviewHref,
  parseOverviewParams,
  type SearchParams,
} from '@/app/ui/markets/overview-params';

/** Picks the overview's market. Each option is a link, so the market lives in the URL. */
export default async function MarketPicker({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { t }] = await Promise.all([searchParams, getI18n()]);
  const { market } = parseOverviewParams(params);

  return (
    <DropdownMenu
      label={t.marketPicker.label}
      heading={t.marketPicker.heading}
      className="h-10 w-full bg-surface/70 ps-3 pe-2.5 shadow-card sm:w-60"
      menuClassName="w-72"
      trigger={
        <>
          <Flag market={market} />
          <span className="grow truncate text-start">{t.markets[market]}</span>
        </>
      }
      options={markets.map((m) => ({
        id: m.id,
        active: m.id === market,
        icon: <Flag market={m.id} />,
        label: t.markets[m.id],
        detail: `${m.exchanges.join(', ')} · ${m.currency === 'GBX' ? t.marketPicker.pence : m.currency}`,
        // A search carries across markets; filters and paging don't.
        href: overviewHref({ query: params.query }, { market: m.id }),
      }))}
    />
  );
}
