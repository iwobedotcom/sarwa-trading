import { fetchKeyStats } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import { formatPrice } from '@/app/lib/market/format';
import { formatCompactNumber } from '@/app/lib/utils';
import { Card, CardHeader, Eyebrow } from '@/app/ui/card';

export default async function KeyStats({ symbol }: { symbol: string }) {
  const [stats, { t }] = await Promise.all([fetchKeyStats(symbol), getI18n()]);
  if (!stats) return null;

  const items = [
    { label: t.stock.open24h, value: formatPrice(symbol, stats.open) },
    { label: t.stock.high24h, value: formatPrice(symbol, stats.high) },
    { label: t.stock.low24h, value: formatPrice(symbol, stats.low) },
    { label: t.stock.volume24h, value: formatCompactNumber(stats.volume) },
    { label: t.stock.high52w, value: formatPrice(symbol, stats.yearHigh) },
    { label: t.stock.low52w, value: formatPrice(symbol, stats.yearLow) },
  ];

  return (
    <Card>
      <CardHeader title={t.stock.keyStats} />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 p-5 md:p-6">
        {items.map((item) => (
          <div key={item.label}>
            <dt>
              <Eyebrow>{item.label}</Eyebrow>
            </dt>
            <dd className="mt-1.5 text-[17px] font-semibold tracking-tight tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
