import { fetchSignalInputs } from '@/app/lib/data';
import { Card, CardHeader } from '@/app/ui/card';
import LiveSignals from '@/app/ui/signals/live-signals';
import SignalsDisclaimer from '@/app/ui/signals/signals-disclaimer';

export default async function MarketSignals() {
  const inputs = await fetchSignalInputs();
  return (
    <Card className="mt-4">
      <CardHeader
        title="Market signals"
        description="Breakouts, big moves and streaks across the market, as they happen"
      />
      <div className="mt-2">
        <LiveSignals
          inputs={inputs}
          limit={6}
          columns={3}
          showSymbol
          empty="A quiet market: nothing unusual right now."
        />
      </div>
      <SignalsDisclaimer />
    </Card>
  );
}
