import { fetchKeyStats } from '@/app/lib/data';
import { formatPrice } from '@/app/lib/market/format';
import { formatCompactNumber } from '@/app/lib/utils';
import { Card, CardHeader, Eyebrow } from '@/app/ui/card';

export default async function KeyStats({ symbol }: { symbol: string }) {
  const stats = await fetchKeyStats(symbol);
  if (!stats) return null;

  const items = [
    { label: 'Open (24h)', value: formatPrice(symbol, stats.open) },
    { label: 'High (24h)', value: formatPrice(symbol, stats.high) },
    { label: 'Low (24h)', value: formatPrice(symbol, stats.low) },
    { label: 'Volume (24h)', value: formatCompactNumber(stats.volume) },
    { label: '52-week high', value: formatPrice(symbol, stats.yearHigh) },
    { label: '52-week low', value: formatPrice(symbol, stats.yearLow) },
  ];

  return (
    <Card>
      <CardHeader title="Key stats" />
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
