import {
  CHART_TYPES,
  CURRENCY_DECIMALS,
  RANGES,
  type ChartType,
  type Currency,
  type Range,
} from '@/app/lib/definitions';

const currencyFormatters = new Map<string, Intl.NumberFormat>();

function currencyFormatter(currency: Currency, compact: boolean) {
  const key = `${currency}:${compact}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    const decimals = CURRENCY_DECIMALS[currency];
    // GBX (pence) isn't an ISO currency: it's formatted as a plain number plus "p".
    formatter = new Intl.NumberFormat('en-US', {
      ...(currency === 'GBX'
        ? {}
        : { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }),
      ...(compact
        ? { notation: 'compact', maximumFractionDigits: 2 }
        : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    });
    currencyFormatters.set(key, formatter);
  }
  return formatter;
}

/** `$231.40`, `AED 14.52`, `₹1,291.50`, `¥2,801.5`, or `2,604.50p` for London. */
export const formatCurrency = (
  amount: number,
  {
    currency = 'USD',
    compact = false,
  }: { currency?: Currency; compact?: boolean } = {},
) => {
  const formatted = currencyFormatter(currency, compact).format(amount);
  return currency === 'GBX' ? `${formatted}p` : formatted;
};

/** `+$12.30` / `-$4.10`, so a change always shows its direction. */
export const formatSignedCurrency = (
  amount: number,
  currency: Currency = 'USD',
) => {
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  return `${sign}${formatCurrency(Math.abs(amount), { currency })}`;
};

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

/** Takes a percentage (1.5 means 1.5%), not a fraction. */
export const formatPercent = (percent: number) =>
  percentFormatter.format(percent / 100);

export const formatCompactNumber = (value: number) =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** Wall-clock time in the viewer's time zone, e.g. 14:02:31. */
export const formatTime = (timestamp: number) =>
  timeFormatter.format(timestamp);

export type Direction = 'up' | 'down' | 'flat';

export const directionOf = (change: number): Direction =>
  change > 0 ? 'up' : change < 0 ? 'down' : 'flat';

const pick = <T extends string>(
  allowed: readonly T[],
  value: string | string[] | undefined,
  fallback: T,
): T => {
  const raw = Array.isArray(value) ? value[0] : value;
  return (
    allowed.find(
      (option) =>
        option === raw?.toUpperCase() || option === raw?.toLowerCase(),
    ) ?? fallback
  );
};

/** Reads `?range=` safely; anything unexpected falls back to 1D. */
export const parseRange = (value: string | string[] | undefined): Range =>
  pick(RANGES, value, '1D');

/** Reads `?chart=` safely; anything unexpected falls back to line. */
export const parseChartType = (
  value: string | string[] | undefined,
): ChartType => pick(CHART_TYPES, value, 'line');

export const RANGE_LABELS: Record<Range, string> = {
  '1D': 'Past 24 hours',
  '1W': 'Past week',
  '1M': 'Past month',
  '1Y': 'Past year',
  ALL: 'Past 5 years',
};
