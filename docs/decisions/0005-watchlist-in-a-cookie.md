# 0005. Store the watchlist in a cookie via a Server Action

- Status: Accepted
- Date: 2026-12-17

## Context

Users star stocks, and every screen must reflect it. There are no user accounts. If the watchlist only existed on the client, the server-rendered HTML wouldn't know which stocks are starred, and the stars would flicker in after the page loads.

## Decision

The watchlist is a list of symbols stored in an `httpOnly` cookie. It is read on the server in `app/lib/data.ts` and changed by a `toggleWatchlist` Server Action in `app/lib/actions.ts`, which checks its input with zod. The star button uses `useOptimistic`, so it flips instantly and rolls back if the action fails.

## Alternatives considered

- **localStorage**: the server can't read it, so the first render would be wrong.
- **A database with anonymous sessions**: the right choice once there are accounts, but too much infrastructure for this scope.

## Consequences

The watchlist is per browser and doesn't sync across devices. Moving to user accounts would only mean changing how `data.ts` and `actions.ts` store it; the UI stays the same.
