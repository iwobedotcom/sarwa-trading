import { notFound } from 'next/navigation';
import { fetchStockChart } from '@/app/lib/data';
import {
  CHART_TYPES,
  RANGES,
  type ChartType,
  type Range,
} from '@/app/lib/definitions';
import { parseChartType, parseRange } from '@/app/lib/utils';
import { Card } from '@/app/ui/card';
import SegmentedControl from '@/app/ui/segmented-control';
import StockChart from '@/app/ui/stock/stock-chart';

const CHART_LABELS: Record<ChartType, string> = {
  line: 'Line',
  candle: 'Candles',
};

// Defaults are left out of the URL so the canonical link stays clean.
function chartHref(symbol: string, range: Range, chart: ChartType) {
  const params = new URLSearchParams();
  if (range !== '1D') params.set('range', range);
  if (chart !== 'line') params.set('chart', chart);
  const query = params.toString();
  return `/stocks/${symbol}${query ? `?${query}` : ''}`;
}

export default async function ChartSection({
  symbol,
  searchParams,
}: {
  symbol: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const range = parseRange(params.range);
  const chartType = parseChartType(params.chart);
  const detail = await fetchStockChart(symbol, range);
  if (!detail) notFound();

  return (
    <Card className="overflow-hidden pb-2">
      <h2 className="sr-only">Price chart</h2>
      <StockChart
        symbol={symbol}
        range={range}
        chartType={chartType}
        candles={detail.candles}
        initialQuote={detail.quote}
        controls={
          <>
            <SegmentedControl
              label="Chart type"
              size="sm"
              segments={CHART_TYPES.map((type) => ({
                label: CHART_LABELS[type],
                href: chartHref(symbol, range, type),
                active: type === chartType,
              }))}
            />
            <SegmentedControl
              label="Time range"
              size="sm"
              segments={RANGES.map((option) => ({
                label: option,
                href: chartHref(symbol, option, chartType),
                active: option === range,
              }))}
            />
          </>
        }
      />
    </Card>
  );
}
