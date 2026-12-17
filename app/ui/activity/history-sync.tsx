'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { serializeViews } from '@/app/lib/activity';
import { readRecentViews } from '@/app/lib/activity-client';

// The value we last refreshed for: if the server somehow reads the cookie differently,
// this stops a refresh loop.
let refreshedFor: string | null = null;

/**
 * Views are written in the browser, so a page restored from the router cache (Back) or
 * left open in another tab can show an old list. When the cookie no longer matches what
 * the server rendered, re-render from the server.
 */
export default function HistorySync({ rendered }: { rendered: string }) {
  const router = useRouter();

  useEffect(() => {
    function check() {
      if (document.visibilityState !== 'visible') return;
      const current = serializeViews(readRecentViews());
      if (current === rendered || current === refreshedFor) return;
      refreshedFor = current;
      router.refresh();
    }
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [rendered, router]);

  return null;
}
