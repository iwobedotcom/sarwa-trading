import { fetchSignalInputs } from '@/app/lib/data';
import { Card, CardHeader } from '@/app/ui/card';
import LiveSignals from '@/app/ui/signals/live-signals';
import SignalsDisclaimer from '@/app/ui/signals/signals-disclaimer';

export default async function StockSignals({ symbol }: { symbol: string }) {
  const inputs = await fetchSignalInputs({ symbol });
  return (
    <Card className="mt-4">
      <CardHeader
        title="Signals"
        description={`Notable events for ${symbol}`}
      />
      <div className="mt-1">
        <LiveSignals
          inputs={inputs}
          limit={5}
          empty={`Nothing unusual for ${symbol} right now.`}
        />
      </div>
      <SignalsDisclaimer />
    </Card>
  );
}
