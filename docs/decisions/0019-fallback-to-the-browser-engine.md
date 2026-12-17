# 0019. Fall back to the in-browser engine while the feed server is unreachable

- Status: Accepted
- Date: 2026-12-17

## Context

The live demo runs the Next.js app on Vercel and the feed server on a free Render instance (`render.yaml`), so it streams over a real `wss://` socket as the brief asks. Free instances sleep after about 15 minutes without traffic and take up to a minute to wake. A reviewer may open the demo weeks after it was deployed, so the first visit will almost always hit a cold start. Until now the app would then show "Reconnecting" with frozen prices for that minute, and indefinitely if the host were gone. That is correct behaviour, but the demo would look broken.

## Decision

- **Socket first, engine as a stand-in.** `createFallbackFeed` wraps the WebSocket feed. If the socket isn't live within 4 seconds of loading, or a live connection stays down that long, it starts the in-browser engine (the same one the server runs). The socket keeps retrying with its usual backoff, and takes over again the moment it is live. Both feeds track every subscribed symbol, so either can take over without a gap.
- **The switch is invisible because prices are deterministic.** The engine computes a price from the symbol and the time (record 0009), so the browser and the server agree on every tick. Nothing jumps when the source changes.
- **Always say where prices come from.** The store tracks the active source (`websocket`, `simulated` or `fallback`). The sidebar card and the status badge's tooltip say "The feed server isn't reachable, so the same engine runs in your browser until it's back".
- **Offline is not covered.** Going offline still pauses prices and shows "You're offline". Showing moving prices to someone with no network would hide that they are cut off.
- **Short drops are not covered either.** A reconnect under 4 seconds shows the usual brief "Reconnecting" state, and a connection that is open but silent still raises the stale-price banner (record 0010). Those paths stay tested.

## Alternatives considered

- **Keep the free instance awake** with an uptime pinger hitting `/health`: another outside service to depend on, and it fixes only the cold start, not a host that has gone away.
- **A paid always-on instance**: removes the cold start for a demo that may be viewed once.
- **Simulate in the browser only** (`NEXT_PUBLIC_MARKET_FEED_URL=simulated`): reliable, but the hosted demo would no longer show the socket.

## Consequences

The demo always shows moving prices, and shows the socket whenever the server is up. The fallback is honest only because the data is simulated: with a real market-data provider there is nothing truthful to fall back to, so this wrapper would be removed and the stale-price banner would be the right behaviour. `feed-config.ts` and the wrapper's comment say so.
