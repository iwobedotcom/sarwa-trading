'use client';

import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useEffect } from 'react';
import { useI18n } from '@/app/ui/i18n-provider';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    // Hook for an error reporting service.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <ExclamationTriangleIcon className="size-10 text-warning" aria-hidden />
      <h2 className="text-xl font-semibold">{t.errors.title}</h2>
      <p className="max-w-sm text-sm text-muted">{t.errors.body}</p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      >
        {t.errors.retry}
      </button>
    </div>
  );
}
