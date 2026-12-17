# 0005. Store the watchlist in a cookie via a Server Action

- Status: Accepted
- Date: 2026-12-17

## Context

Users star stocks, and every screen must reflect it. There are no user accounts. If the watchlist only existed on the client, the server-rendered HTML wouldn't know which stocks are starred, and the stars would flicker in after the page loads.

## Decision

The watchlist is a list of symbols stored in an `httpOnly` cookie. It is read on the server in `app/lib/data.ts` and changed by a `setStarred(symbol, starred)` Server Action in `app/lib/actions.ts`, which checks its input with zod. It sets membership rather than flipping it, so a repeated or late request can never undo itself. Setting the cookie makes Next re-render the current page, so every star, list and the sidebar count update in the same round trip. The cookie is parsed defensively (unknown symbols dropped, de-duplicated, capped at 50) in `app/lib/watchlist.ts`. The star button uses `useOptimistic`, so it flips instantly and rolls back if the action fails. Other open tabs hear about each change over a `BroadcastChannel` and refresh from the server, so a star in one tab shows up in every tab.

## Alternatives considered

- **localStorage**: the server can't read it, so the first render would be wrong.
- **A database with anonymous sessions**: the right choice once there are accounts, but too much infrastructure for this scope.

## Consequences

The watchlist is per browser and doesn't sync across devices. Moving to user accounts would only mean changing how `data.ts` and `actions.ts` store it; the UI stays the same.
