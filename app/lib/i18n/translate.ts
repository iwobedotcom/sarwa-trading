import type { Locale } from '@/app/lib/definitions';

type Values = Record<string, string | number>;

/** Fills `{name}` placeholders; unknown ones are left visible so they're easy to spot. */
export const fill = (template: string, values: Values) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );

/**
 * Wraps a ticker in Unicode isolates (FSI…PDI), the plain-text form of <bdi>, so
 * "2222.SR" keeps its order inside an Arabic sentence. For visible text only: keep
 * accessible names free of invisible characters.
 */
export const isolate = (text: string) => `\u2068${text}\u2069`;

export type PluralForms = Record<Intl.LDMLPluralRule, string>;

const pluralRules = new Map<Locale, Intl.PluralRules>();

/** Picks the plural form for `count` (Arabic has six) and fills it. */
export function plural(
  locale: Locale,
  forms: PluralForms,
  count: number,
  values: Values = {},
) {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRules.set(locale, rules);
  }
  return fill(forms[rules.select(count)], { count, ...values });
}

/**
 * Locale tag for Intl date and relative-time formatting. Arabic keeps Western digits,
 * like every number in the app.
 */
export const intlLocale = (locale: Locale) =>
  locale === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB';
