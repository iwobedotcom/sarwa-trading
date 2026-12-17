import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import Link from '@/app/ui/link';
import { getI18n } from '@/app/lib/i18n/server';
import { generatePagination } from '@/app/lib/utils';

/** Link-based pagination (the next-learn pattern), so the page lives in the URL. */
export default async function Pagination({
  currentPage,
  totalPages,
  hrefFor,
}: {
  currentPage: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const { t } = await getI18n();
  const pages = generatePagination(currentPage, totalPages);

  // Arrows point the way the reading direction flows, so they flip in Arabic.
  const arrow = (direction: 'previous' | 'next') => {
    const target = direction === 'previous' ? currentPage - 1 : currentPage + 1;
    const disabled = target < 1 || target > totalPages;
    const Icon = direction === 'previous' ? ArrowLeftIcon : ArrowRightIcon;
    const label = t.pagination[direction];
    const className =
      'flex size-9 items-center justify-center rounded-lg border border-border';
    return disabled ? (
      <span className={clsx(className, 'text-subtle opacity-50')} aria-hidden>
        <Icon className="size-4 rtl:rotate-180" />
      </span>
    ) : (
      <Link
        href={hrefFor(target)}
        scroll={false}
        aria-label={label}
        className={clsx(
          className,
          'text-muted transition-colors hover:border-border-strong hover:text-foreground',
        )}
      >
        <Icon className="size-4 rtl:rotate-180" aria-hidden />
      </Link>
    );
  };

  return (
    <nav aria-label={t.pagination.label} className="flex items-center gap-1.5">
      {arrow('previous')}
      <ol className="flex items-center gap-1">
        {pages.map((page, i) => (
          <li key={`${page}-${i}`}>
            {page === '...' ? (
              <span className="flex size-9 items-center justify-center text-sm text-subtle">
                …
              </span>
            ) : (
              <Link
                href={hrefFor(page)}
                scroll={false}
                aria-current={page === currentPage ? 'page' : undefined}
                className={clsx(
                  'flex size-9 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors',
                  page === currentPage
                    ? 'bg-surface-raised text-foreground shadow-card'
                    : 'text-muted hover:bg-surface-raised/60 hover:text-foreground',
                )}
              >
                {page}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {arrow('next')}
    </nav>
  );
}
