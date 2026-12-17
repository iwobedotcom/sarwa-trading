# 0015. Recently viewed and your activity, kept in the browser

- Status: Accepted
- Date: 2026-12-17

## Context

A trading app should remember what you were just looking at. We wanted a "Recently viewed" strip on the overview, recent stocks in search, and a short timeline of your own views and watchlist changes. There are no accounts, so like the watchlist (record 0005) this history lives in the browser.

Stock pages are prerendered (`generateStaticParams`), so the server never runs when someone opens one, and recording a view on the server would need an extra request per visit. Calling a Server Action that sets a cookie also re-renders the current page, which would redraw the chart on every visit.

## Decision

- **Two cookies, one per writer.** `sarwa-recent` holds recently viewed stocks and is written by the browser (`TrackView` on the stock page, `app/lib/activity-client.ts`). It holds only public tickers and times, so it doesn't need to be `httpOnly`. `sarwa-activity` holds star and unstar events and is written by the existing `setStarred` action next to the watchlist, so it stays `httpOnly`. With one writer per cookie, the two can't overwrite each other.
- **Read on the server.** The overview strip and the activity card on the watchlist page are server-rendered from the cookies, so they appear with the first HTML and don't pop in after load. Both values are parsed defensively in `app/lib/activity.ts`: unknown symbols, bad times and duplicates are dropped, and both lists are capped (12 views, 20 watchlist changes).
- **Staying fresh.** Views change in the browser, so a page restored with Back, or left open in another tab, could show an old list. `HistorySync` compares the cookie with what the server rendered and refreshes once if they differ.
- **Small rules that keep it useful.** A revisited stock moves to the front instead of repeating. Starring and unstarring the same stock within a minute keeps only the final state, so stray clicks don't fill the feed. Relative times ("5 min ago") render from the request time on the server and then follow the browser's clock.
- **Clearing.** Both lists have a Clear button. It is a form posting to a Server Action, so it works before JavaScript loads.

## Alternatives considered

- **localStorage**: easy to write from the browser, but the server can't read it, so the strip would pop in after every load.
- **One shared cookie**: the browser and the server action would each rewrite it, and one could drop the other's latest change.
- **A simulated stream of other people's trades**: it looks busy, but it means nothing without the order flow we deliberately left out.

## Consequences

History is per browser and private to it, like the watchlist. With accounts it would move to the server alongside the watchlist, changing only `data.ts`, `actions.ts` and `activity-client.ts`.
