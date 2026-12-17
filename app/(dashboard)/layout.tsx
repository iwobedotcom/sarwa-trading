import SideNav from '@/app/ui/shell/side-nav';
import TopBar from '@/app/ui/shell/top-bar';

// On desktop the app floats as a rounded panel on the canvas; on mobile it fills the screen.
export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className="md:h-dvh md:p-3 lg:p-4">
      <div className="relative flex min-h-dvh flex-col bg-background md:h-full md:min-h-0 md:flex-row md:overflow-hidden md:rounded-[28px] md:border md:border-border md:shadow-frame">
        <aside className="shrink-0 border-b border-border md:w-64 md:border-r md:border-b-0">
          <SideNav />
        </aside>
        <div className="relative flex min-w-0 grow flex-col md:overflow-y-auto">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[480px] ambient-glow"
          />
          <TopBar />
          <main className="relative mx-auto w-full max-w-[1360px] grow px-4 py-6 md:px-8 md:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
