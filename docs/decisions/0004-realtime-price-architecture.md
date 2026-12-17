# 0004. Mock WebSocket server behind a swappable `PriceFeed`

- Status: Accepted
- Date: 2026-12-17

## Context

Prices must update live over a socket, and the brief allows a mocked backend as long as it behaves like the real thing. Vercel serverless functions can't hold WebSocket connections open, so a socket-only design couldn't be deployed as a simple demo.

## Decision

- **Deterministic price engine:** a seeded random walk generates prices. History, the server-rendered first price and live ticks all come from the same engine, so the chart and the live price always agree.
- **Mock market server:** `server/` contains a small Node WebSocket server. Clients send `subscribe`/`unsubscribe` messages for symbols and receive tick messages, much like a real market-data API. `pnpm dev` starts it alongside Next.
- **`PriceFeed` interface:** the client depends only on this interface, which has two implementations:
  - `WebSocketFeed`, used when a socket URL is configured;
  - `SimulatedFeed`, which runs the same engine in the browser, used when no URL is set (for example on a Vercel preview).

  A real provider can be added as a third implementation without touching the UI.

- **Client price store:** built on `useSyncExternalStore`. Each component subscribes to just the symbols it shows, so a tick re-renders only the rows that changed. The store reconnects with exponential backoff and reports the connection state (live, reconnecting or offline).

## Alternatives considered

- **Server-Sent Events from a route handler**: deploys anywhere, but the brief asks for a socket, and SSE is one-way, so dynamic subscriptions would need a second channel.
- **socket.io**: adds a protocol layer and a bigger bundle we don't need. Plain WebSocket is enough.
- **A global state library (Zustand, Redux)**: `useSyncExternalStore` covers this one store with no dependency.

## Consequences

Running the app locally starts two processes. The in-browser fallback means the deployed demo isn't using a real socket, and the README must say so clearly.
