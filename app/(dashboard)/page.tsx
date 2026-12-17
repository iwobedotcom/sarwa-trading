import PageHeader from '@/app/ui/page-header';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Market overview',
};

export default function Page() {
  return (
    <>
      <PageHeader
        title="Market overview"
        description="Live prices across the market, updated in real time."
      />
      <section className="rounded-2xl border border-border surface-card p-6 text-sm text-muted">
        The live stock list lands here in step 5.
      </section>
    </>
  );
}
