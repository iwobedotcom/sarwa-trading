export default function SarwaLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 28 28"
        className="size-7 shrink-0"
        aria-hidden
        focusable="false"
      >
        <rect width="28" height="28" rx="8" className="fill-accent" />
        <path
          d="M6 17.5h3.5l2.5-6 4 9 2.5-5.5H22"
          fill="none"
          className="stroke-accent-foreground"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight text-foreground">
        Sarwa Trading
      </span>
    </div>
  );
}
