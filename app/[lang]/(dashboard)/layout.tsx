import { getI18n } from '@/app/lib/i18n/server';
import FeedHealthBanner from '@/app/ui/shell/feed-health-banner';
import SideNav from '@/app/ui/shell/side-nav';
import TopBar from '@/app/ui/shell/top-bar';
import WatchlistSync from '@/app/ui/watchlist/watchlist-sync';

// On desktop the app floats as a rounded panel on the canvas; on mobile it fills the screen.
export default async function Layout({ children }: LayoutProps<'/[lang]'>) {
  const { t } = await getI18n();
  return (
    <div className="md:h-dvh md:p-3 lg:p-4">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t.app.skipToContent}
      </a>
      <div className="relative flex min-h-dvh flex-col bg-background md:h-full md:min-h-0 md:flex-row md:overflow-hidden md:rounded-[28px] md:border md:border-border md:shadow-frame">
        <aside className="shrink-0 border-b border-border md:w-64 md:border-e md:border-b-0">
          <SideNav />
        </aside>
        <div className="relative flex min-w-0 grow flex-col md:overflow-y-auto">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[480px] ambient-glow"
          />
          <TopBar />
          <FeedHealthBanner />
          <WatchlistSync />
          <main
            id="main"
            tabIndex={-1}
            className="relative mx-auto w-full max-w-[1360px] grow px-4 py-6 focus:outline-none md:px-8 md:py-8"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
