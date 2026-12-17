const currencyFormatters = new Map<string, Intl.NumberFormat>();

function currencyFormatter(currency: string, compact: boolean) {
  const key = `${currency}:${compact}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      ...(compact
        ? { notation: 'compact', maximumFractionDigits: 2 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    });
    currencyFormatters.set(key, formatter);
  }
  return formatter;
}

export const formatCurrency = (
  amount: number,
  { currency = 'USD', compact = false } = {},
) => currencyFormatter(currency, compact).format(amount);

/** `+$12.30` / `-$4.10`, so a change always shows its direction. */
export const formatSignedCurrency = (amount: number, currency = 'USD') => {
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

export type Direction = 'up' | 'down' | 'flat';

export const directionOf = (change: number): Direction =>
  change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
