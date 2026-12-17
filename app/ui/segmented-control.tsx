import clsx from 'clsx';
import Link from '@/app/ui/link';

export type Segment = { label: string; href: string; active: boolean };

// Options are links, so the selection lives in the URL (shareable, back-button friendly).
export default function SegmentedControl({
  label,
  segments,
  size = 'md',
}: {
  label: string;
  segments: Segment[];
  size?: 'sm' | 'md';
}) {
  return (
    <nav
      aria-label={label}
      className="inline-flex items-center gap-0.5 rounded-xl border border-border bg-surface-raised/60 p-1"
    >
      {segments.map((segment) => (
        <Link
          key={segment.label}
          href={segment.href}
          scroll={false}
          replace
          aria-current={segment.active ? 'true' : undefined}
          className={clsx(
            'rounded-lg font-medium transition-colors',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]',
            segment.active
              ? 'bg-surface text-foreground shadow-card'
              : 'text-muted hover:text-foreground',
          )}
        >
          {segment.label}
        </Link>
      ))}
    </nav>
  );
}
