import Breadcrumbs from '@/app/ui/shell/breadcrumbs';
import ThemeToggle from '@/app/ui/theme-toggle';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-8">
      <Breadcrumbs />
      <div className="flex items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
