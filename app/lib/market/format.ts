import { currencyOf } from '@/app/lib/market/instruments';
import { formatCurrency, formatSignedCurrency } from '@/app/lib/utils';

/** A price in its listing's own currency: `$231.40`, `AED 14.52`, `2,604.50p`. */
export const formatPrice = (symbol: string, amount: number) =>
  formatCurrency(amount, { currency: currencyOf(symbol) });

/** A price change with its sign, in the listing's currency. */
export const formatSignedPrice = (symbol: string, amount: number) =>
  formatSignedCurrency(amount, currencyOf(symbol));
