'use client';

import NextLink from 'next/link';
import { localizeHref } from '@/app/lib/i18n/config';
import { useI18n } from '@/app/ui/i18n-provider';

/**
 * next/link that keeps you in your language: `/stocks/AAPL` becomes `/ar/stocks/AAPL`.
 * Use it for every internal link, so no component has to know about locales.
 */
export default function Link({
  href,
  ...props
}: Omit<React.ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const { locale } = useI18n();
  return <NextLink href={localizeHref(locale, href)} {...props} />;
}
