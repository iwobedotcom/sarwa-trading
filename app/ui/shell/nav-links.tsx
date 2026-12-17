'use client';

import { Squares2X2Icon, StarIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from '@/app/ui/link';
import { usePathname } from 'next/navigation';
import { stripLocale } from '@/app/lib/i18n/config';
import { useI18n } from '@/app/ui/i18n-provider';

const links = [
  { key: 'overview', href: '/', icon: Squares2X2Icon },
  { key: 'watchlist', href: '/watchlist', icon: StarIcon },
] as const;

function isActive(pathname: string, href: string) {
  // Stock detail pages belong to the markets overview section.
  if (href === '/') return pathname === '/' || pathname.startsWith('/stocks/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** `badges` lets the server stream in per-link extras (e.g. the watchlist count). */
export default function NavLinks({
  badges = {},
}: {
  badges?: Partial<Record<string, React.ReactNode>>;
}) {
  const pathname = stripLocale(usePathname());
  const { t } = useI18n();

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.key}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={clsx(
              'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
              active
                ? 'surface-card text-foreground'
                : 'text-muted hover:bg-surface-raised/70 hover:text-foreground',
            )}
          >
            {active ? (
              <span
                aria-hidden
                className="absolute -start-4 top-1/2 hidden h-5 w-0.75 -translate-y-1/2 rounded-e-full bg-accent shadow-[0_0_12px_2px_var(--glow)] md:block"
              />
            ) : null}
            <LinkIcon
              className={clsx(
                'size-4.5 shrink-0 transition-colors',
                active ? 'text-accent' : 'text-subtle group-hover:text-muted',
              )}
              aria-hidden
            />
            <span>{t.nav[link.key]}</span>
            {badges[link.href]}
          </Link>
        );
      })}
    </>
  );
}
