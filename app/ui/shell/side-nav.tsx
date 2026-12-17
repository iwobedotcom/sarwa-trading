import Link from 'next/link';
import NavLinks from '@/app/ui/shell/nav-links';
import SarwaLogo from '@/app/ui/sarwa-logo';

export default function SideNav() {
  return (
    <div className="flex h-full flex-col gap-6 px-4 py-4 md:py-6">
      <Link
        href="/"
        className="flex h-9 items-center rounded-lg px-2"
        aria-label="Sarwa Trading home"
      >
        <SarwaLogo />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        <p className="mb-1 hidden px-3 text-[11px] font-medium tracking-[0.14em] text-subtle uppercase md:block">
          Markets
        </p>
        <div className="flex gap-1 md:flex-col">
          <NavLinks />
        </div>
      </nav>
    </div>
  );
}
