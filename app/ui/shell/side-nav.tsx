import Link from 'next/link';
import { Suspense } from 'react';
import SarwaLogo from '@/app/ui/sarwa-logo';
import FeedStatusCard from '@/app/ui/shell/feed-status-card';
import NavLinks from '@/app/ui/shell/nav-links';
import WatchlistCount from '@/app/ui/watchlist/watchlist-count';

export default function SideNav() {
  return (
    <div className="flex h-full flex-col gap-5 px-4 py-4 md:gap-8 md:py-6">
      <Link
        href="/"
        className="flex h-9 items-center rounded-lg px-1"
        aria-label="Sarwa Trading home"
      >
        <SarwaLogo />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-2">
        <p className="hidden px-3 text-[11px] font-medium tracking-[0.14em] text-subtle uppercase md:block">
          Markets
        </p>
        <div className="flex gap-1 md:flex-col">
          <NavLinks
            badges={{
              '/watchlist': (
                <Suspense fallback={null}>
                  <WatchlistCount />
                </Suspense>
              ),
            }}
          />
        </div>
      </nav>
      <div className="mt-auto hidden md:block">
        <FeedStatusCard />
      </div>
    </div>
  );
}
