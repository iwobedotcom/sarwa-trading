import { NextResponse, type NextRequest } from 'next/server';
import { isLocale, LOCALE_COOKIE, pickLocale } from '@/app/lib/i18n/config';

/** Sends a URL without a language (`/stocks/AAPL`) to the visitor's language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split('/')[1])) return;

  const locale = pickLocale(
    request.cookies.get(LOCALE_COOKIE)?.value,
    request.headers.get('accept-language'),
  );
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Not a dotted-path exclusion: tickers like EMAAR.AE contain dots.
  matcher: ['/((?!_next/|__nextjs|favicon\\.ico).*)'],
};
