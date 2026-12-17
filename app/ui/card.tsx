import clsx from 'clsx';

export function Card({
  className,
  children,
  ...props
}: React.ComponentProps<'section'>) {
  return (
    <section
      className={clsx(
        'rounded-2xl border border-border surface-card',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5 md:px-6 md:pt-6">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/** Small uppercase label used above stat values. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-medium tracking-[0.12em] text-subtle uppercase">
      {children}
    </p>
  );
}
