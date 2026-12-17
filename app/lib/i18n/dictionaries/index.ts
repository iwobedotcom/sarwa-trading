import type { Locale } from '@/app/lib/definitions';
import { ar } from '@/app/lib/i18n/dictionaries/ar';
import { en, type Dictionary } from '@/app/lib/i18n/dictionaries/en';

export type { Dictionary };

// Both are small (a few KB), so they ship statically rather than as lazy chunks.
export const dictionaries: Record<Locale, Dictionary> = { en, ar };
