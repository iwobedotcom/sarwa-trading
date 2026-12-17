import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google';

export const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

// Used for prices and other numbers, with tabular figures so digits don't shift as they tick.
export const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Geist has no Arabic letters. Listed after Geist in --font-sans, so Latin text (tickers,
// prices) keeps Geist and only Arabic script falls through to this face.
export const arabicSans = IBM_Plex_Sans_Arabic({
  variable: '--font-arabic',
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
});
