import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { Card } from '@/app/ui/card';

export default function NotFound() {
  return (
    <Card className="mx-auto mt-8 flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center">
      <MagnifyingGlassIcon className="size-10 text-subtle" aria-hidden />
      <h1 className="text-xl font-semibold">Stock not found</h1>
      <p className="text-sm text-muted">
        We don&apos;t list that symbol. Browse the market overview to find
        another stock.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      >
        Back to markets
      </Link>
    </Card>
  );
}
