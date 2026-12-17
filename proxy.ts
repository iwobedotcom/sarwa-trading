import { NextResponse, type NextRequest } from 'next/server';
import { isLocale, LOCALE_COOKIE, pickLocale } from '@/app/lib/i18n/config';
import { canonicalPath } from '@/app/lib/routing';

/**
 * Normalizes URLs before rendering: adds the visitor's language when it's missing
 * (`/stocks/AAPL` → `/ar/stocks/AAPL`) and upper-cases tickers, in one redirect.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, first, ...rest] = pathname.split('/');
  const hasLocale = isLocale(first);
  const path = hasLocale ? `/${rest.join('/')}` : pathname;
  const canonical = canonicalPath(path);
  if (hasLocale && canonical === path) return;

  const locale = hasLocale
    ? first
    : pickLocale(
        request.cookies.get(LOCALE_COOKIE)?.value,
        request.headers.get('accept-language'),
      );
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${canonical === '/' ? '' : canonical}`;
  // A ticker's case is permanent; the language choice depends on the visitor.
  return NextResponse.redirect(url, hasLocale ? 308 : 307);
}

export const config = {
  // Not a dotted-path exclusion: tickers like EMAAR.AE contain dots.
  matcher: ['/((?!_next/|__nextjs|favicon\\.ico).*)'],
};
