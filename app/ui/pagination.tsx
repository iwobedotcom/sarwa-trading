import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import Link from 'next/link';
import { generatePagination } from '@/app/lib/utils';

/** Link-based pagination (the next-learn pattern), so the page lives in the URL. */
export default function Pagination({
  currentPage,
  totalPages,
  hrefFor,
}: {
  currentPage: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const pages = generatePagination(currentPage, totalPages);

  const arrow = (direction: 'left' | 'right') => {
    const target = direction === 'left' ? currentPage - 1 : currentPage + 1;
    const disabled = target < 1 || target > totalPages;
    const Icon = direction === 'left' ? ArrowLeftIcon : ArrowRightIcon;
    const label = direction === 'left' ? 'Previous page' : 'Next page';
    const className =
      'flex size-9 items-center justify-center rounded-lg border border-border';
    return disabled ? (
      <span className={clsx(className, 'text-subtle opacity-50')} aria-hidden>
        <Icon className="size-4" />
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
        <Icon className="size-4" aria-hidden />
      </Link>
    );
  };

  return (
    <nav aria-label="Pagination" className="flex items-center gap-1.5">
      {arrow('left')}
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
      {arrow('right')}
    </nav>
  );
}
