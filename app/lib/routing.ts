/**
 * The canonical form of an app path: tickers are upper case (`/stocks/emaar.ae` →
 * `/stocks/EMAAR.AE`). Done in the proxy, before rendering: if the page redirected
 * instead, the cached redirect for `aapl` would land on the same file as `AAPL` on
 * case-insensitive file systems (Windows, macOS) and loop.
 */
export function canonicalPath(path: string) {
  const match = /^\/stocks\/([^/]+)$/.exec(path);
  return match ? `/stocks/${match[1]!.toUpperCase()}` : path;
}
