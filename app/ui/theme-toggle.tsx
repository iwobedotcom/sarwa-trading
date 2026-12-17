'use client';

import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from 'next-themes';
import { useI18n } from '@/app/ui/i18n-provider';
import IconButton from '@/app/ui/icon-button';

// Both icons are always rendered and swapped with the `dark:` variant, so the
// server HTML matches the client without waiting for the theme to mount.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();

  return (
    <IconButton
      label={t.topBar.toggleTheme}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <SunIcon className="hidden size-4.5 dark:block" aria-hidden />
      <MoonIcon className="size-4.5 dark:hidden" aria-hidden />
    </IconButton>
  );
}
