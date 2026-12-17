import PageHeader from '@/app/ui/page-header';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Watchlist',
};

export default function Page() {
  return (
    <>
      <PageHeader
        title="Watchlist"
        description="The stocks you've starred, all in one place."
      />
      <section className="rounded-2xl border border-border surface-card p-6 text-sm text-muted">
        Starred stocks land here in step 7.
      </section>
    </>
  );
}
