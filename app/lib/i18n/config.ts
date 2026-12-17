import { LOCALES, type Locale } from '@/app/lib/definitions';

// Locale routing helpers, free of Next and DOM imports so the proxy, server, client
// and tests can all use them. Every route lives under /[lang] (record 0016).

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'sarwa-lang';

export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  ar: 'العربية',
};

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value);

export const directionOf = (locale: Locale) =>
  locale === 'ar' ? 'rtl' : 'ltr';

/** `/stocks/AAPL` → `/ar/stocks/AAPL`; `/?market=ae` → `/ar?market=ae`. */
export function localizeHref(locale: Locale, href: string) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  return href === '/' || href.startsWith('/?') || href.startsWith('/#')
    ? `/${locale}${href.slice(1)}`
    : `/${locale}${href}`;
}

/** Swaps the locale at the start of a pathname, keeping the rest of the path. */
export function switchLocale(pathname: string, locale: Locale) {
  const [, first, ...rest] = pathname.split('/');
  const path = isLocale(first) ? rest.join('/') : [first, ...rest].join('/');
  return path ? `/${locale}/${path}` : `/${locale}`;
}

/**
 * The language for a visitor arriving without one in the URL: their saved choice, then
 * the first supported language their browser asks for, then English.
 */
export function pickLocale(
  saved: string | undefined,
  acceptLanguage: string | null,
): Locale {
  if (isLocale(saved)) return saved;
  const preferred = (acceptLanguage ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.find((p) => p.trim().startsWith('q='));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of preferred) {
    const language = tag.split('-')[0];
    if (isLocale(language)) return language;
  }
  return DEFAULT_LOCALE;
}

/** The path without its locale: `/ar/stocks/AAPL` → `/stocks/AAPL`, `/ar` → `/`. */
export function stripLocale(pathname: string) {
  const [, first, ...rest] = pathname.split('/');
  return isLocale(first) ? `/${rest.join('/')}` : pathname;
}
