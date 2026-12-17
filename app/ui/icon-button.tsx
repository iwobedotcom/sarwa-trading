import clsx from 'clsx';

/** Square icon-only button. `label` is required so every icon button has an accessible name. */
export default function IconButton({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      className={clsx(
        'flex size-9 items-center justify-center rounded-xl border border-border bg-surface/60 text-muted transition-all hover:border-border-strong hover:bg-surface-raised hover:text-foreground active:scale-95',
        className,
      )}
      {...props}
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}
