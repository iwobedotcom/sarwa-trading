'use client';

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { useI18n } from '@/app/ui/i18n-provider';

// Keeps the search term in the URL (?query=), so results are shareable and survive reloads.
export default function Search({ placeholder }: { placeholder: string }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { t } = useI18n();

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    if (term.trim()) params.set('query', term.trim());
    else params.delete('query');
    params.delete('page');
    const search = params.toString();
    replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  }, 250);

  return (
    <div className="relative w-full sm:w-72">
      <label htmlFor="search" className="sr-only">
        {t.search.pageLabel}
      </label>
      <input
        id="search"
        type="search"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        defaultValue={searchParams.get('query') ?? ''}
        onChange={(event) => handleSearch(event.target.value)}
        className="peer h-10 w-full rounded-xl border border-border bg-surface/70 ps-10 pe-3 text-sm shadow-card transition-colors outline-none placeholder:text-subtle hover:border-border-strong focus:border-accent/60 focus:outline-none"
      />
      <MagnifyingGlassIcon
        className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-subtle peer-focus:text-accent"
        aria-hidden
      />
    </div>
  );
}
