import { LanguageIcon } from '@heroicons/react/20/solid';
import { Suspense } from 'react';
import Breadcrumbs from '@/app/ui/shell/breadcrumbs';
import CommandMenu from '@/app/ui/shell/command-menu';
import ConnectionStatus from '@/app/ui/shell/connection-status';
import LanguageSelect from '@/app/ui/shell/language-select';
import ThemeToggle from '@/app/ui/theme-toggle';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/70 px-4 backdrop-blur-xl backdrop-saturate-150 md:px-8">
      <Breadcrumbs />
      <div className="flex items-center gap-2 sm:gap-3">
        <CommandMenu />
        <ConnectionStatus />
        {/* The switcher reads the query string, which only the browser knows. */}
        <Suspense
          fallback={
            <span className="flex size-9 items-center justify-center rounded-xl border border-border text-muted">
              <LanguageIcon className="size-4.5" aria-hidden />
            </span>
          }
        >
          <LanguageSelect />
        </Suspense>
        <ThemeToggle />
      </div>
    </header>
  );
}
