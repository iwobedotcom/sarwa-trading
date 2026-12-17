/** A small "Clear" form button for a server action, so it works before JavaScript loads. */
export default function ClearHistory({
  action,
  label,
  text,
}: {
  action: () => Promise<void>;
  /** Full accessible name, e.g. "Clear recently viewed". */
  label: string;
  text: string;
}) {
  return (
    <form action={action}>
      <button
        type="submit"
        aria-label={label}
        className="rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
      >
        {text}
      </button>
    </form>
  );
}
