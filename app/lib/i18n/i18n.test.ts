import { describe, expect, it } from 'vitest';
import {
  localizeHref,
  pickLocale,
  stripLocale,
  switchLocale,
} from '@/app/lib/i18n/config';
import { ar } from '@/app/lib/i18n/dictionaries/ar';
import { en } from '@/app/lib/i18n/dictionaries/en';
import { fill, plural } from '@/app/lib/i18n/translate';
import { canonicalPath } from '@/app/lib/routing';
import { formatRelativeTime } from '@/app/lib/utils';

describe('locale routing', () => {
  it('prefixes internal links and leaves the rest alone', () => {
    expect(localizeHref('ar', '/')).toBe('/ar');
    expect(localizeHref('ar', '/?market=ae')).toBe('/ar?market=ae');
    expect(localizeHref('en', '/stocks/EMAAR.AE')).toBe('/en/stocks/EMAAR.AE');
    expect(localizeHref('ar', 'https://example.com')).toBe(
      'https://example.com',
    );
    expect(localizeHref('ar', '//cdn.example.com/x')).toBe(
      '//cdn.example.com/x',
    );
  });

  it('swaps and strips the locale segment', () => {
    expect(switchLocale('/en/stocks/AAPL', 'ar')).toBe('/ar/stocks/AAPL');
    expect(switchLocale('/en', 'ar')).toBe('/ar');
    expect(switchLocale('/watchlist', 'ar')).toBe('/ar/watchlist');
    expect(stripLocale('/ar/stocks/AAPL')).toBe('/stocks/AAPL');
    expect(stripLocale('/ar')).toBe('/');
  });

  it('prefers the saved choice, then the browser, then English', () => {
    expect(pickLocale('ar', 'en-US')).toBe('ar');
    expect(pickLocale(undefined, 'ar-AE,ar;q=0.9,en;q=0.8')).toBe('ar');
    expect(pickLocale(undefined, 'fr-FR,en;q=0.5,ar;q=0.4')).toBe('en');
    expect(pickLocale(undefined, 'fr-FR,ar;q=0')).toBe('en');
    expect(pickLocale('xx', null)).toBe('en');
  });
});

describe('canonicalPath', () => {
  it('upper-cases tickers and leaves other paths alone', () => {
    expect(canonicalPath('/stocks/emaar.ae')).toBe('/stocks/EMAAR.AE');
    expect(canonicalPath('/stocks/AAPL')).toBe('/stocks/AAPL');
    expect(canonicalPath('/watchlist')).toBe('/watchlist');
    expect(canonicalPath('/')).toBe('/');
  });
});

describe('translation helpers', () => {
  it('fills placeholders and keeps unknown ones visible', () => {
    expect(fill('Watch {symbol}', { symbol: 'AAPL' })).toBe('Watch AAPL');
    expect(fill('{missing}', {})).toBe('{missing}');
  });

  it('uses all of Arabic’s plural forms', () => {
    const forms = ar.table.count.stocks;
    expect([0, 1, 2, 3, 11, 100].map((n) => plural('ar', forms, n))).toEqual([
      'لا توجد أسهم',
      'سهم واحد',
      'سهمان',
      '3 أسهم',
      '11 سهمًا',
      '100 سهم',
    ]);
    expect(plural('en', en.table.count.stocks, 1)).toBe('1 stock');
  });

  it('writes relative times in Arabic with Western digits', () => {
    const now = Date.UTC(2026, 11, 17, 12);
    expect(formatRelativeTime(now - 5 * 60_000, now, 'ar')).toMatch(/5/);
    expect(formatRelativeTime(now - 26 * 3_600_000, now, 'ar')).toBe('أمس');
  });

  it('has an Arabic entry for every English one', () => {
    const keys = (value: object, prefix = ''): string[] =>
      Object.entries(value).flatMap(([key, child]) =>
        typeof child === 'object'
          ? keys(child as object, `${prefix}${key}.`)
          : [`${prefix}${key}`],
      );
    expect(keys(ar).sort()).toEqual(keys(en).sort());
  });
});
