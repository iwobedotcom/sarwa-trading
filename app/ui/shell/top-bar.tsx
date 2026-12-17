import Breadcrumbs from '@/app/ui/shell/breadcrumbs';
import CommandMenu from '@/app/ui/shell/command-menu';
import ConnectionStatus from '@/app/ui/shell/connection-status';
import ThemeToggle from '@/app/ui/theme-toggle';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/70 px-4 backdrop-blur-xl backdrop-saturate-150 md:px-8">
      <Breadcrumbs />
      <div className="flex items-center gap-3">
        <CommandMenu />
        <ConnectionStatus />
        <ThemeToggle />
      </div>
    </header>
  );
}
