import { fetchSignalInputs } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
import { fill, isolate } from '@/app/lib/i18n/translate';
import { Card, CardHeader } from '@/app/ui/card';
import LiveSignals from '@/app/ui/signals/live-signals';
import SignalsDisclaimer from '@/app/ui/signals/signals-disclaimer';

export default async function StockSignals({ symbol }: { symbol: string }) {
  const [inputs, { t }] = await Promise.all([
    fetchSignalInputs({ symbol }),
    getI18n(),
  ]);
  return (
    <Card className="mt-4">
      <CardHeader
        title={t.signals.stockTitle}
        description={fill(t.signals.stockDescription, {
          symbol: isolate(symbol),
        })}
      />
      <div className="mt-1">
        <LiveSignals
          inputs={inputs}
          limit={5}
          empty={fill(t.signals.stockEmpty, { symbol: isolate(symbol) })}
        />
      </div>
      <SignalsDisclaimer />
    </Card>
  );
}
