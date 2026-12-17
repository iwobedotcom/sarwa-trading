import { fetchSignalInputs } from '@/app/lib/data';
import { getI18n } from '@/app/lib/i18n/server';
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
  const [inputs, { t }] = await Promise.all([
    fetchSignalInputs({ market }),
    getI18n(),
  ]);
  return (
    <Card className="mt-4">
      <CardHeader
        title={t.signals.marketTitle}
        description={t.signals.marketDescription}
      />
      <div className="mt-2">
        <LiveSignals
          inputs={inputs}
          limit={6}
          columns={3}
          showSymbol
          empty={t.signals.marketEmpty}
        />
      </div>
      <SignalsDisclaimer />
    </Card>
  );
}
