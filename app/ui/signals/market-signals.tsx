import { fetchSignalInputs } from '@/app/lib/data';
import { Card, CardHeader } from '@/app/ui/card';
import {
  parseOverviewParams,
  type SearchParams,
} from '@/app/ui/markets/overview-params';
import LiveSignals from '@/app/ui/signals/live-signals';
import SignalsDisclaimer from '@/app/ui/signals/signals-disclaimer';

export default async function MarketSignals({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { market } = parseOverviewParams(await searchParams);
  const inputs = await fetchSignalInputs({ market });
  return (
    <Card className="mt-4">
      <CardHeader
        title="Market signals"
        description="Breakouts, big moves and streaks in this market, as they happen"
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
