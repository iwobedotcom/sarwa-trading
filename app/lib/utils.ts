import {
  CHART_TYPES,
  CURRENCY_DECIMALS,
  MARKET_IDS,
  RANGES,
  type ChartType,
  type Currency,
  type MarketId,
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

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
});

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", then "12 Dec". */
export function formatRelativeTime(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return dateFormatter.format(at);
}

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

/** Reads `?market=` safely; anything unexpected falls back to the US. */
export const parseMarket = (value: string | string[] | undefined): MarketId =>
  pick(MARKET_IDS, value, 'us');

/** Reads `?page=` as a whole number from 1 to `totalPages`. */
export function parsePage(
  value: string | string[] | undefined,
  totalPages: number,
) {
  const page = Number.parseInt(
    Array.isArray(value) ? (value[0] ?? '') : (value ?? ''),
    10,
  );
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(page, Math.max(totalPages, 1));
}

/** Page numbers with ellipses, as in the next-learn dashboard: 1 2 3 … 9 10. */
export function generatePagination(
  currentPage: number,
  totalPages: number,
): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, '...', totalPages - 1, totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, 2, '...', totalPages - 2, totalPages - 1, totalPages];
  }
  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
}
