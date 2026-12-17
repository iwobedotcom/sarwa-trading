import '@/app/ui/global.css';
import type { Metadata, Viewport } from 'next';
import { LOCALES } from '@/app/lib/definitions';
import { directionOf } from '@/app/lib/i18n/config';
import { getI18n } from '@/app/lib/i18n/server';
import { arabicSans, geistMono, geistSans } from '@/app/ui/fonts';
import { I18nProvider } from '@/app/ui/i18n-provider';
import ThemeProvider from '@/app/ui/theme-provider';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: { template: `%s | ${t.app.name}`, default: t.app.name },
    description: t.app.description,
    alternates: {
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f8fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0d' },
  ],
};

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const { locale } = await getI18n();
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html
      lang={locale}
      dir={directionOf(locale)}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${locale === 'ar' ? arabicSans.variable : ''} h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans text-foreground md:bg-canvas">
        <I18nProvider locale={locale}>
          <ThemeProvider>{children}</ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
