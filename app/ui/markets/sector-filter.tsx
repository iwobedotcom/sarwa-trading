'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** Sector dropdown; like search, it writes to the URL (?sector=) and resets the page. */
export default function SectorFilter({ sectors }: { sectors: string[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  return (
    <div>
      <label htmlFor="sector" className="sr-only">
        Sector
      </label>
      <select
        id="sector"
        value={searchParams.get('sector') ?? ''}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams);
          if (event.target.value) params.set('sector', event.target.value);
          else params.delete('sector');
          params.delete('page');
          const search = params.toString();
          replace(search ? `${pathname}?${search}` : pathname, {
            scroll: false,
          });
        }}
        className="h-8 rounded-lg border border-border bg-surface-raised/60 px-2.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong"
      >
        <option value="">All sectors</option>
        {sectors.map((sector) => (
          <option key={sector} value={sector}>
            {sector}
          </option>
        ))}
      </select>
    </div>
  );
}
