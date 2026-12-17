import type { Locale, Signal } from '@/app/lib/definitions';
import type { Dictionary } from '@/app/lib/i18n/dictionaries';
import { fill, isolate, plural } from '@/app/lib/i18n/translate';
import { formatCurrency, formatPercent } from '@/app/lib/utils';

/** Writes a signal's title and detail in the given language. */
export function describeSignal(
  signal: Signal,
  locale: Locale,
  t: Dictionary['signals'],
): { title: string; detail: string } {
  const message = signal.message;
  switch (message.key) {
    case 'high52':
    case 'high30':
    case 'low52':
    case 'low30':
      return {
        title: t[message.key],
        detail: fill(t[`${message.key}Detail`], {
          level: formatCurrency(message.level, { currency: message.currency }),
        }),
      };
    case 'move':
      return {
        title: fill(message.percent > 0 ? t.moveUp : t.moveDown, {
          percent: formatPercent(Math.abs(message.percent)).replace('+', ''),
        }),
        detail: fill(t.moveDetail, { symbol: isolate(signal.symbol) }),
      };
    case 'cross':
      return {
        title: message.above ? t.crossAbove : t.crossBelow,
        detail: fill(t.crossDetail, {
          level: formatCurrency(message.level, { currency: message.currency }),
        }),
      };
    case 'streak': {
      const days = Math.abs(message.days);
      const up = message.days > 0;
      return {
        title: plural(locale, up ? t.streakUp : t.streakDown, days),
        detail: fill(up ? t.streakUpDetail : t.streakDownDetail, {
          count: days,
        }),
      };
    }
    case 'volume':
      return {
        title: fill(t.volume, { ratio: message.ratio.toFixed(1) }),
        detail: t.volumeDetail,
      };
  }
}
