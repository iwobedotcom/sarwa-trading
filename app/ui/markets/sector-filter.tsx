'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useI18n } from '@/app/ui/i18n-provider';

/**
 * Sector dropdown; like search, it writes to the URL (?sector=) and resets the page. The
 * value stays the English sector key so links work in every language.
 */
export default function SectorFilter({
  sectors,
}: {
  sectors: { value: string; label: string }[];
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { t } = useI18n();

  return (
    <div>
      <label htmlFor="sector" className="sr-only">
        {t.table.sector}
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
        <option value="">{t.table.allSectors}</option>
        {sectors.map((sector) => (
          <option key={sector.value} value={sector.value}>
            {sector.label}
          </option>
        ))}
      </select>
    </div>
  );
}
