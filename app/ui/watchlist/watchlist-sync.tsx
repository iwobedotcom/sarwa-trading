'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { onWatchlistChange } from '@/app/lib/watchlist-sync';

/** Re-renders this tab from the server when another tab stars or unstars a stock. */
export default function WatchlistSync() {
  const router = useRouter();
  useEffect(() => onWatchlistChange(() => router.refresh()), [router]);
  return null;
}
