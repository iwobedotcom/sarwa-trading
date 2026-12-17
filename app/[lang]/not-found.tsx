import { FaceFrownIcon } from '@heroicons/react/24/outline';
import { getI18n } from '@/app/lib/i18n/server';
import Link from '@/app/ui/link';

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <FaceFrownIcon className="size-10 text-subtle" aria-hidden />
      <h1 className="text-xl font-semibold">{t.errors.notFound}</h1>
      <p className="text-sm text-muted">{t.errors.notFoundBody}</p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      >
        {t.stock.backToMarkets}
      </Link>
    </main>
  );
}
