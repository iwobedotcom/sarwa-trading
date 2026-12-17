'use client';

import { LanguageIcon } from '@heroicons/react/20/solid';
import { usePathname, useSearchParams } from 'next/navigation';
import { LOCALES } from '@/app/lib/definitions';
import {
  LOCALE_COOKIE,
  LOCALE_NAMES,
  switchLocale,
} from '@/app/lib/i18n/config';
import DropdownMenu from '@/app/ui/dropdown-menu';
import { useI18n } from '@/app/ui/i18n-provider';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * Switches language on the same page, keeping the query (market, range, filters). The
 * choice is remembered in a cookie, so links without a language open in it next time.
 */
export default function LanguageSelect() {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const query = useSearchParams().toString();

  return (
    <DropdownMenu
      label={t.topBar.language}
      reload
      align="end"
      className="h-9 bg-surface/60 px-2.5 text-muted hover:text-foreground"
      menuClassName="w-44"
      onSelect={(id) => {
        document.cookie = `${LOCALE_COOKIE}=${id}; Path=/; Max-Age=${ONE_YEAR_IN_SECONDS}; SameSite=Lax`;
      }}
      trigger={
        <>
          <LanguageIcon className="size-4.5 shrink-0" aria-hidden />
          <span className="hidden sm:inline">{LOCALE_NAMES[locale]}</span>
        </>
      }
      options={LOCALES.map((option) => ({
        id: option,
        lang: option,
        active: option === locale,
        label: LOCALE_NAMES[option],
        href: `${switchLocale(pathname, option)}${query ? `?${query}` : ''}`,
      }))}
    />
  );
}
