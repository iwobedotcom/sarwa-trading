export default function SarwaLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 32 32"
        className="size-8 shrink-0 drop-shadow-[0_4px_12px_var(--glow)]"
        aria-hidden
        focusable="false"
      >
        <defs>
          <linearGradient id="sarwa-logo-fill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop
              offset="100%"
              stopColor="color-mix(in oklab, var(--accent) 65%, black)"
            />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#sarwa-logo-fill)" />
        <rect
          x="0.5"
          y="0.5"
          width="31"
          height="31"
          rx="8.5"
          fill="none"
          stroke="white"
          strokeOpacity="0.18"
        />
        <path
          d="M7 19.5h4l2.75-6.5 4.5 10 2.75-6H25"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight text-foreground">
        Sarwa <span className="text-muted">Trading</span>
      </span>
    </div>
  );
}
