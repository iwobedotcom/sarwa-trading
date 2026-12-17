import SideNav from '@/app/ui/shell/side-nav';
import TopBar from '@/app/ui/shell/top-bar';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="shrink-0 border-b border-border md:sticky md:top-0 md:h-screen md:w-60 md:border-r md:border-b-0">
        <SideNav />
      </aside>
      <div className="flex min-w-0 grow flex-col">
        <TopBar />
        <main className="mx-auto w-full max-w-[1400px] grow px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
