'use client';

import { createContext, use } from 'react';
import type { Locale } from '@/app/lib/definitions';
import { dictionaries, type Dictionary } from '@/app/lib/i18n/dictionaries';

const I18nContext = createContext<{ locale: Locale; t: Dictionary } | null>(
  null,
);

/** Gives Client Components the locale chosen by the root layout. */
export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <I18nContext value={{ locale, t: dictionaries[locale] }}>
      {children}
    </I18nContext>
  );
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>.');
  return value;
}
