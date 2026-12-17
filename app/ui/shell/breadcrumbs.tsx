'use client';

import { ChevronRightIcon } from '@heroicons/react/20/solid';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Crumb = { label: string; href: string };

function crumbsFor(pathname: string): Crumb[] {
  const markets = { label: 'Markets', href: '/' };
  if (pathname === '/') return [markets, { label: 'Overview', href: '/' }];
  if (pathname === '/watchlist')
    return [markets, { label: 'Watchlist', href: '/watchlist' }];

  const symbol = pathname.match(/^\/stocks\/([^/]+)/)?.[1];
  if (symbol)
    return [markets, { label: decodeURIComponent(symbol), href: pathname }];

  return [markets];
}

export default function Breadcrumbs() {
  const crumbs = crumbsFor(usePathname());

  return (
    <nav aria-label="Breadcrumb">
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
                  {crumb.label}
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
                    className="size-4 text-subtle"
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
