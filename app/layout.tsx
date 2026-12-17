import '@/app/ui/global.css';
import { geistMono, geistSans } from '@/app/ui/fonts';
import ThemeProvider from '@/app/ui/theme-provider';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | Sarwa Trading',
    default: 'Sarwa Trading',
  },
  description:
    'Live stock prices, historical charts and a personal watchlist, streamed in real time.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f8fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0d' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans text-foreground md:bg-canvas">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
