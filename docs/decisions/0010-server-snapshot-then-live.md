# 0010. Render a server snapshot, then hand over to the live feed

- Status: Accepted
- Date: 2026-12-17

## Context

A live page that renders empty and fills in once a socket connects looks broken for a moment and shifts the layout. The page also needs to be fast to first paint, sharable (search and sort in the URL) and correct under Cache Components, where reading the clock during prerendering is an error.

## Decision

- **Partial Prerendering:** the page header, layout and skeletons are a static shell, served instantly. Price-dependent sections each sit in their own `<Suspense>` boundary and stream in. `/` builds as `◐ Partial Prerender`.
- **Per-request snapshot:** `fetchMarketSnapshot()` in `app/lib/data.ts` calls `await io()` before reading the clock, so prices are computed per request and never baked in at build time. React `cache()` dedupes it across the sections of one render.
- **Handover:** server components pass each quote to live client leaves (`LivePrice`, `LiveChangeBadge`, `TickerStrip`, `MarketBreadth`) as `initial`. The hooks show whichever of the initial and the live quote is newer, so the first paint already has real prices and there is no flicker when the socket takes over.
- **URL state:** search (`?query=`, debounced, the same pattern as the next-learn reference) and sorting (`?sort=&dir=`) live in the URL and are applied on the server.

## Alternatives considered

- **Client-only rendering**: an empty first paint and layout shift, and no prices in the HTML.
- **`'use cache'` with a short lifetime**: a few seconds of staleness is harmless because the live feed overwrites it, but the cache would add nothing, since the engine computes a snapshot in microseconds.

## Consequences

Server-side sorting uses snapshot values, so rows don't reorder on every tick, which is intentional: rows jumping under the cursor is worse. Every new price-dependent section needs its own Suspense boundary and skeleton.
