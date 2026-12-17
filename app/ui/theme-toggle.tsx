'use client';

import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from 'next-themes';
import IconButton from '@/app/ui/icon-button';

// Both icons are always rendered and swapped with the `dark:` variant, so the
// server HTML matches the client without waiting for the theme to mount.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <IconButton
      label="Toggle colour theme"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <SunIcon className="hidden size-4.5 dark:block" aria-hidden />
      <MoonIcon className="size-4.5 dark:hidden" aria-hidden />
    </IconButton>
  );
}
