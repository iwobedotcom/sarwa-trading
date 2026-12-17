import '@/app/ui/global.css';
import { geistMono, geistSans } from '@/app/ui/fonts';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | Sarwa Trading',
    default: 'Sarwa Trading',
  },
  description:
    'Live stock prices, historical charts and a personal watchlist, streamed in real time.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
