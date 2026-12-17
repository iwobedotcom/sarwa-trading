'use client';

import { ChevronRightIcon } from '@heroicons/react/20/solid';
import Link from '@/app/ui/link';
import { usePathname } from 'next/navigation';
import { stripLocale } from '@/app/lib/i18n/config';
import type { Dictionary } from '@/app/lib/i18n/dictionaries';
import { useI18n } from '@/app/ui/i18n-provider';

type Crumb = { label: string; href: string };

function crumbsFor(pathname: string, t: Dictionary): Crumb[] {
  const markets = { label: t.nav.section, href: '/' };
  if (pathname === '/') return [markets, { label: t.nav.overview, href: '/' }];
  if (pathname === '/watchlist')
    return [markets, { label: t.nav.watchlist, href: '/watchlist' }];

  const symbol = pathname.match(/^\/stocks\/([^/]+)/)?.[1];
  if (symbol)
    return [markets, { label: decodeURIComponent(symbol), href: pathname }];

  return [markets];
}

export default function Breadcrumbs() {
  const { t } = useI18n();
  const crumbs = crumbsFor(stripLocale(usePathname()), t);

  return (
    <nav aria-label={t.nav.breadcrumb}>
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={crumb.label} className="flex items-center gap-1.5">
              {isLast ? (
                <span
                  aria-current="page"
                  className="font-medium text-foreground"
                >
                  <bdi>{crumb.label}</bdi>
                </span>
              ) : (
                <>
                  <Link
                    href={crumb.href}
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                  <ChevronRightIcon
                    className="size-4 text-subtle rtl:rotate-180"
                    aria-hidden
                  />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
