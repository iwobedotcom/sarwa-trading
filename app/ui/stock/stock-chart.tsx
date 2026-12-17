'use client';

import clsx from 'clsx';
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  CrosshairMode,
  HistogramSeries,
  LastPriceAnimationMode,
  LineStyle,
  TickMarkType,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import type {
  Candle,
  ChartType,
  Locale,
  Quote,
  Range,
} from '@/app/lib/definitions';
import { fill, intlLocale } from '@/app/lib/i18n/translate';
import { RANGE_CONFIG } from '@/app/lib/market/engine';
import { formatPrice, formatSignedPrice } from '@/app/lib/market/format';
import { useQuote } from '@/app/lib/realtime/hooks';
import { directionOf, formatPercent } from '@/app/lib/utils';
import { useI18n } from '@/app/ui/i18n-provider';
import { LivePrice } from '@/app/ui/live-price';
import { readChartTheme } from '@/app/ui/stock/chart-theme';

type Hover = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
};

const toChartTime = (ms: number) => Math.floor(ms / 1000) as UTCTimestamp;
const fromChartTime = (time: Time) => (time as number) * 1000;

const isIntraday = (range: Range) =>
  range === '1D' || range === '1W' || range === '1M';

function formatHoverTime(ms: number, range: Range, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: range === '1D' || range === '1W' ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: isIntraday(range) ? undefined : 'numeric',
    hour: isIntraday(range) ? '2-digit' : undefined,
    minute: isIntraday(range) ? '2-digit' : undefined,
  }).format(ms);
}

function formatTick(time: Time, type: TickMarkType, locale: Locale) {
  const date = new Date(fromChartTime(time));
  const tag = intlLocale(locale);
  switch (type) {
    case TickMarkType.Year:
      return String(date.getFullYear());
    case TickMarkType.Month:
      return date.toLocaleDateString(tag, { month: 'short' });
    case TickMarkType.DayOfMonth:
      return date.toLocaleDateString(tag, {
        day: 'numeric',
        month: 'short',
      });
    default:
      return date.toLocaleTimeString(tag, {
        hour: '2-digit',
        minute: '2-digit',
      });
  }
}

type ChartRefs = {
  chart: IChartApi;
  price: ISeriesApi<'Area'> | ISeriesApi<'Candlestick'>;
  volume: ISeriesApi<'Histogram'>;
};

/**
 * Price header and interactive chart for one stock. Server-rendered candles seed it; live
 * quotes then extend the last candle (or open a new one each interval). Hovering the chart
 * shows that point's price and change in the header.
 */
export default function StockChart({
  symbol,
  range,
  chartType,
  candles,
  initialQuote,
  controls,
}: {
  symbol: string;
  range: Range;
  chartType: ChartType;
  candles: Candle[];
  initialQuote: Quote;
  controls: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ChartRefs | null>(null);
  // Candles including live updates, so rebuilding the chart (e.g. on theme change) keeps them.
  const dataRef = useRef<Candle[]>(candles);
  const lastTickRef = useRef(0);
  const [hover, setHover] = useState<Hover | null>(null);
  const { resolvedTheme } = useTheme();
  const { locale, t } = useI18n();
  const entry = useQuote(symbol, initialQuote);
  const interval = RANGE_CONFIG[range].interval;

  useEffect(() => {
    dataRef.current = candles;
    lastTickRef.current = 0;
  }, [candles]);

  // Build the chart. Rebuilt when the data set, chart type or theme changes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const data = dataRef.current;
    const theme = readChartTheme();
    const rising = (data.at(-1)?.close ?? 0) >= (data[0]?.open ?? 0);

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: theme.text,
        fontFamily: getComputedStyle(document.body).fontFamily,
        fontSize: 11,
        attributionLogo: true,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: theme.grid, style: LineStyle.Dashed },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: {
        borderVisible: false,
        timeVisible: isIntraday(range),
        secondsVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
        tickMarkFormatter: (time: Time, type: TickMarkType) =>
          formatTick(time, type, locale),
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: theme.crosshair,
          style: LineStyle.Dashed,
          width: 1,
          labelBackgroundColor: theme.labelBackground,
        },
        horzLine: {
          color: theme.crosshair,
          style: LineStyle.Dashed,
          width: 1,
          labelBackgroundColor: theme.labelBackground,
        },
      },
      localization: {
        priceFormatter: (price: number) => formatPrice(symbol, price),
        timeFormatter: (time: Time) =>
          formatHoverTime(fromChartTime(time), range, locale),
      },
      // A fixed, full-range view reads better than a pannable one at this size.
      handleScroll: false,
      handleScale: false,
    });

    const price =
      chartType === 'line'
        ? chart.addSeries(AreaSeries, {
            lineColor: rising ? theme.positive : theme.negative,
            topColor: (rising ? theme.positiveArea : theme.negativeArea)[0],
            bottomColor: (rising ? theme.positiveArea : theme.negativeArea)[1],
            lineWidth: 2,
            priceLineStyle: LineStyle.Dashed,
            lastPriceAnimation: matchMedia('(prefers-reduced-motion: reduce)')
              .matches
              ? LastPriceAnimationMode.Disabled
              : LastPriceAnimationMode.OnDataUpdate,
            crosshairMarkerRadius: 4,
          })
        : chart.addSeries(CandlestickSeries, {
            upColor: theme.positive,
            downColor: theme.negative,
            wickUpColor: theme.positive,
            wickDownColor: theme.negative,
            borderVisible: false,
            priceLineStyle: LineStyle.Dashed,
          });
    price
      .priceScale()
      .applyOptions({ scaleMargins: { top: 0.08, bottom: 0.24 } });

    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: '',
      priceFormat: { type: 'volume' },
      lastValueVisible: false,
      priceLineVisible: false,
    });
    volume
      .priceScale()
      .applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });

    if (chartType === 'line') {
      (price as ISeriesApi<'Area'>).setData(
        data.map((c) => ({ time: toChartTime(c.time), value: c.close })),
      );
    } else {
      (price as ISeriesApi<'Candlestick'>).setData(
        data.map((c) => ({ ...c, time: toChartTime(c.time) })),
      );
    }
    volume.setData(
      data.map((c) => ({
        time: toChartTime(c.time),
        value: c.volume,
        color: c.close >= c.open ? theme.positiveVolume : theme.negativeVolume,
      })),
    );
    chart.timeScale().fitContent();

    const onCrosshairMove = (param: MouseEventParams) => {
      if (!param.time || !param.point) {
        setHover(null);
        return;
      }
      const point = param.seriesData.get(price);
      if (!point) return;
      const time = fromChartTime(param.time);
      if ('close' in point) {
        setHover({
          time,
          open: point.open,
          high: point.high,
          low: point.low,
          close: point.close,
        });
      } else if ('value' in point) {
        setHover({
          time,
          open: point.value,
          high: point.value,
          low: point.value,
          close: point.value,
        });
      }
    };
    chart.subscribeCrosshairMove(onCrosshairMove);
    chartRef.current = { chart, price, volume };

    return () => {
      chart.unsubscribeCrosshairMove(onCrosshairMove);
      chart.remove();
      chartRef.current = null;
    };
  }, [candles, chartType, locale, range, resolvedTheme, symbol]);

  // Stream live quotes into the last candle, opening a new one at each interval boundary.
  useEffect(() => {
    const refs = chartRef.current;
    const quote = entry?.quote;
    const data = dataRef.current;
    const last = data.at(-1);
    if (!refs || !quote || !last || quote.timestamp <= lastTickRef.current)
      return;
    lastTickRef.current = quote.timestamp;

    const bucket = Math.floor(quote.timestamp / interval) * interval;
    if (bucket < last.time) return;

    const recent = data.slice(-20);
    const typicalVolume =
      recent.reduce((sum, c) => sum + c.volume, 0) / recent.length;
    const elapsed = Math.min(1, (quote.timestamp - bucket) / interval);
    const next: Candle =
      bucket > last.time
        ? {
            time: bucket,
            open: last.close,
            high: Math.max(last.close, quote.price),
            low: Math.min(last.close, quote.price),
            close: quote.price,
            volume: typicalVolume * elapsed,
          }
        : {
            ...last,
            high: Math.max(last.high, quote.price),
            low: Math.min(last.low, quote.price),
            close: quote.price,
          };
    dataRef.current =
      bucket > last.time ? [...data, next] : [...data.slice(0, -1), next];

    const time = toChartTime(next.time);
    if (chartType === 'line') {
      (refs.price as ISeriesApi<'Area'>).update({ time, value: next.close });
    } else {
      (refs.price as ISeriesApi<'Candlestick'>).update({ ...next, time });
    }
    const theme = readChartTheme();
    refs.volume.update({
      time,
      value: next.volume,
      color:
        next.close >= next.open ? theme.positiveVolume : theme.negativeVolume,
    });
  }, [entry, interval, chartType]);

  const periodStart = candles[0]?.open ?? initialQuote.price;
  const shownPrice = hover?.close ?? entry?.quote.price ?? initialQuote.price;
  const change = shownPrice - periodStart;
  const changePercent = (change / periodStart) * 100;
  const direction = directionOf(change);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 pt-5 md:px-6 md:pt-6">
        <div className="min-w-0">
          <p className="text-[40px] leading-none font-semibold tracking-[-0.03em] tabular-nums md:text-[48px]">
            {hover ? (
              formatPrice(symbol, hover.close)
            ) : (
              <LivePrice symbol={symbol} initial={initialQuote} />
            )}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
            <span
              dir="ltr"
              className={clsx('font-medium tabular-nums', {
                'text-positive': direction === 'up',
                'text-negative': direction === 'down',
                'text-muted': direction === 'flat',
              })}
            >
              {formatSignedPrice(symbol, change)} (
              {formatPercent(changePercent)})
            </span>
            <span className="text-muted">
              {hover
                ? formatHoverTime(hover.time, range, locale)
                : t.ranges[range]}
            </span>
          </p>
          {hover && chartType === 'candle' ? (
            <dl className="mt-2 flex gap-3 text-xs text-muted tabular-nums">
              {(['open', 'high', 'low', 'close'] as const).map((key) => (
                <div key={key} className="flex gap-1">
                  <dt className="uppercase">{t.stock.ohlc[key]}</dt>
                  <dd className="text-foreground">
                    {formatPrice(symbol, hover[key])}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">{controls}</div>
      </div>

      {/* A figure, not role="img": the chart library adds a link (its attribution)
          inside, and an image can't contain interactive content. */}
      <figure
        aria-label={fill(t.stock.chartLabel, {
          symbol,
          range: t.ranges[range],
          from: formatPrice(symbol, periodStart),
          to: formatPrice(symbol, candles.at(-1)?.close ?? periodStart),
        })}
        className="mt-4"
      >
        <div
          ref={containerRef}
          // The chart keeps time running left to right and its price scale on the
          // right in every language, as trading platforms in Arabic do.
          dir="ltr"
          className="h-[340px] w-full transition-opacity md:h-[420px] stale:opacity-60"
        />
      </figure>
    </>
  );
}
