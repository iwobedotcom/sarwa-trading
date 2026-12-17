import Link from '@/app/ui/link';
import { fetchRelatedStocks } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import { Card, CardHeader } from '@/app/ui/card';
import { LiveChangeBadge, LivePrice } from '@/app/ui/live-price';
import StockAvatar from '@/app/ui/stock-avatar';

export default async function RelatedStocks({ symbol }: { symbol: string }) {
  const [rows, { t }] = await Promise.all([
    fetchRelatedStocks(symbol),
    getI18n(),
  ]);

  return (
    <Card>
      <CardHeader
        title={t.stock.related}
        description={t.stock.relatedDescription}
      />
      <ul className="p-2 pt-3">
        {rows.map(({ instrument, quote }) => (
          <li key={instrument.symbol}>
            <Link
              href={`/stocks/${instrument.symbol}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-raised/70"
            >
              <StockAvatar symbol={instrument.symbol} size="sm" />
              <span className="min-w-0 grow">
                <span className="block text-sm font-semibold">
                  <bdi>{instrument.symbol}</bdi>
                </span>
                <span className="block truncate text-xs text-muted">
                  {instrument.name}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <LivePrice
                  symbol={instrument.symbol}
                  initial={quote}
                  className="text-sm font-medium"
                />
                <LiveChangeBadge
                  symbol={instrument.symbol}
                  initial={quote}
                  size="sm"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
