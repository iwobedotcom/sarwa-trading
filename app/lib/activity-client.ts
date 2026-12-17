import {
  parseViews,
  RECENT_VIEWS_COOKIE,
  recordView,
  serializeViews,
} from '@/app/lib/activity';

// Browser side of recently viewed. The cookie isn't httpOnly because the browser writes
// it; it holds only public tickers and times, and the server validates it on every read.

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

function readCookie(name: string) {
  const prefix = `${name}=`;
  return document.cookie
    .split('; ')
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
}

export const readRecentViews = () =>
  parseViews(readCookie(RECENT_VIEWS_COOKIE));

export function rememberView(symbol: string) {
  const value = serializeViews(
    recordView(readRecentViews(), symbol, Date.now()),
  );
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${RECENT_VIEWS_COOKIE}=${value}; Path=/; Max-Age=${ONE_YEAR_IN_SECONDS}; SameSite=Lax${secure}`;
}
