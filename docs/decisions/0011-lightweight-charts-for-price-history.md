# 0011. Use TradingView Lightweight Charts for price history

- Status: Accepted
- Date: 2026-12-17

## Context

The stock page needs a historical chart for 1D, 1W, 1M, 1Y and ALL. It has to show a line view and a candlestick view with volume, a crosshair that reports the hovered price, both themes, and live updates every second without redrawing the whole chart. It is the centrepiece of the page, so it has to feel like a trading app, not a generic dashboard.

## Decision

- **Library:** `lightweight-charts` v5 (Apache-2.0, about 45 KB gzipped, one tiny dependency). It is built for financial time series: canvas rendering, candlesticks, a magnet crosshair, a last-price line and `series.update()` for streaming ticks.
- **One client leaf:** `app/ui/stock/stock-chart.tsx` is the only client part. The range and chart type (`?range=1W&chart=candle`) live in the URL and are switched with the link-based `SegmentedControl`, so the server renders the candles and the client only draws them. Defaults are left out of the URL.
- **Live:** the chart subscribes through `useQuote`. Each tick extends the current candle, or opens a new one at the range's interval boundary, with the same bucketing the engine uses on the server.
- **Hover:** the price header doubles as the crosshair legend and shows the hovered price, time and change from the start of the period (OHLC in candle mode), so no floating tooltip covers the data.
- **Theme:** colours are read from the design tokens at build time and converted to plain `rgba()` through a 1×1 canvas (`chart-theme.ts`). The chart is rebuilt when the theme changes, so it never hard-codes a colour.
- **Attribution:** the library's license asks for attribution; the default TradingView logo link is kept.

## Alternatives considered

- **Recharts / Visx (SVG)**: flexible, but candlesticks, a magnet crosshair and smooth streaming would all be hand-built, and SVG gets slow with 5 years of data plus per-second updates.
- **Hand-written SVG** (as for the list sparklines): fine for a 48-point sparkline, too much code to get axes, scaling and crosshairs right for a full chart.
- **Highcharts Stock / ECharts**: capable, but much heavier, and Highcharts needs a commercial license.

## Consequences

One new runtime dependency. The chart is a canvas, so it carries a descriptive `aria-label` (range, start and end price) and the hover data is mirrored as text in the header. Panning and zooming are turned off on purpose: the range tabs cover navigation, and a fixed view is easier to read at this size.
