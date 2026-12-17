import { lang } from 'next/root-params';
import { DEFAULT_LOCALE, isLocale } from '@/app/lib/i18n/config';
import { dictionaries } from '@/app/lib/i18n/dictionaries';

/**
 * The current locale and its dictionary, for any Server Component. Reads the root
 * `[lang]` param, which is known at build time, so pages stay prerendered.
 */
export async function getI18n() {
  const value = await lang();
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;
  return { locale, t: dictionaries[locale] };
}
