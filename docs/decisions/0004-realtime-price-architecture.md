# 0004. Mock WebSocket server behind a swappable `PriceFeed`

- Status: Accepted
- Date: 2026-12-17

## Context

Prices must update live over a socket, and the brief allows a mocked backend as long as it behaves like the real thing. Vercel serverless functions can't hold WebSocket connections open, so a socket-only design couldn't be deployed as a simple demo.

## Decision

- **Deterministic price engine:** prices are a pure function of instrument and time (see decision 0009). History, the server-rendered first price and live ticks all come from the same engine, so the chart and the live price always agree.
- **Mock market server:** `server/` contains a small Node WebSocket server. Clients send `subscribe`/`unsubscribe` messages for symbols and receive tick messages, much like a real market-data API. `pnpm dev` starts it alongside Next.
- **`PriceFeed` interface:** the client depends only on this interface, which has two implementations:
  - `createWebSocketFeed`, used when a socket URL is configured, and by default in development;
  - `createSimulatedFeed`, which runs the same engine in the browser. It is used when `NEXT_PUBLIC_MARKET_FEED_URL=simulated`, for hosts that can't run a socket server (for example a Vercel preview). With the variable unset, development and production builds alike connect to the feed server on the page's host at port 4001, which `pnpm dev` and `pnpm start` both run, so the socket is what you see locally. `app/lib/realtime/feed-config.ts` makes the choice.

  A real provider can be added as a third implementation without touching the UI.

- **Client price store** (`price-store.ts`): built on `useSyncExternalStore`. Each component subscribes to just the symbols it shows, so a tick re-renders only the rows that changed. Subscriptions are reference-counted and released after a short grace period, so moving between pages that share symbols doesn't churn the socket.
- **Resilience:** the WebSocket feed reconnects with exponential backoff and jitter, re-subscribes after every reconnect, and waits for the browser's `online` event while offline. The connection state (connecting, live, reconnecting, offline) is shown in the top bar.
- **Stale prices:** a watchdog in the price store marks prices stale when the connection has been down for more than 1.5 s, or when the socket claims to be live but nothing has arrived for 5 s (a silent stall). Short blips are ignored to avoid flicker, and silence in a hidden tab is not counted, because browsers throttle timers there. While prices are stale, every live value dims through a `stale:` CSS variant keyed on one attribute on `<html>`, so nothing re-renders. A banner says why and shows the time of the last price, and the badge reads "Delayed" during a stall. A trading screen must never show old prices as if they were live.
- **Feed server hardening:** the server runs on a plain HTTP server, so limits apply before the WebSocket handshake. `GET /health` returns live stats and responds 503 if ticks stop. It caps connections (503), symbols per connection (50) and message rate (30 per 10 s, then close 1008), and an optional origin allow-list (`MARKET_FEED_ALLOWED_ORIGINS`) refuses other websites with 403. Quotes are latest-wins, so a client with more than 64 KB unsent skips ticks rather than making the server queue them, and one with more than 1 MB is cut off and reconnects fresh. Ticks are re-aligned every second so they never drift. Shutdown closes clients with 1001 so they reconnect straight away, and every socket has an error handler, so a malformed or oversized frame can no longer crash the process.

## Alternatives considered

- **Server-Sent Events from a route handler**: deploys anywhere, but the brief asks for a socket, and SSE is one-way, so dynamic subscriptions would need a second channel.
- **socket.io**: adds a protocol layer and a bigger bundle we don't need. Plain WebSocket is enough.
- **A global state library (Zustand, Redux)**: `useSyncExternalStore` covers this one store with no dependency.

## Consequences

Running the app locally starts two processes. The in-browser fallback means the deployed demo isn't using a real socket, and the README must say so clearly.
