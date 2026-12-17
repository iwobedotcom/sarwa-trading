import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { getI18n } from '@/app/lib/i18n/server';
import { Card } from '@/app/ui/card';
import Link from '@/app/ui/link';

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <Card className="mx-auto mt-8 flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center">
      <MagnifyingGlassIcon className="size-10 text-subtle" aria-hidden />
      <h1 className="text-xl font-semibold">{t.stock.notFound}</h1>
      <p className="text-sm text-muted">{t.stock.notFoundBody}</p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      >
        {t.stock.backToMarkets}
      </Link>
    </Card>
  );
}
