'use client';

import { Squares2X2Icon, StarIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { name: 'Overview', href: '/', icon: Squares2X2Icon },
  { name: 'Watchlist', href: '/watchlist', icon: StarIcon },
];

function isActive(pathname: string, href: string) {
  // Stock detail pages belong to the markets overview section.
  if (href === '/') return pathname === '/' || pathname.startsWith('/stocks/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.name}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={clsx(
              'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
              active
                ? 'bg-surface-raised text-foreground'
                : 'text-muted hover:bg-surface-raised/60 hover:text-foreground',
            )}
          >
            <LinkIcon className="size-5 shrink-0" aria-hidden />
            <span>{link.name}</span>
          </Link>
        );
      })}
    </>
  );
}
