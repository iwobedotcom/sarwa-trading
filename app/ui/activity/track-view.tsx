'use client';

import { useEffect } from 'react';
import { rememberView } from '@/app/lib/activity-client';

/** Records a visit to this stock's page in the browser's recently viewed list. */
export default function TrackView({ symbol }: { symbol: string }) {
  useEffect(() => rememberView(symbol), [symbol]);
  return null;
}
