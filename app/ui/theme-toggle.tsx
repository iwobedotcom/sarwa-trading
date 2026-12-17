'use client';

import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from 'next-themes';

// Both icons are always rendered and swapped with the `dark:` variant, so the
// server HTML matches the client without waiting for the theme to mount.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="flex size-9 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
    >
      <SunIcon className="hidden size-[18px] dark:block" aria-hidden />
      <MoonIcon className="size-[18px] dark:hidden" aria-hidden />
      <span className="sr-only">Toggle colour theme</span>
    </button>
  );
}
