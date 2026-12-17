# 0013. Factual market signals derived from the price engine

- Status: Accepted
- Date: 2026-12-17

## Context

Trading apps surface "what's happening": breakouts, big moves, unusual volume. We wanted that sense of activity without a news feed. Real news would contradict our simulated prices, and made-up headlines about real companies would be misleading. Sarwa is a regulated broker, so anything shown must also not read as advice.

## Decision

- **Source:** signals come from the same deterministic engine as prices and charts, so they always agree with what's on screen. The kinds are: 30-day and 52-week highs and lows, 24-hour moves of 2.5% or more, fresh crosses of the 50-day average, streaks of 4 or more days, and volume at least 1.5 times its 20-day average.
- **Two halves:** `computeFacts` (server) reduces a year of daily candles to a few numbers per stock. `deriveSignals(facts, quote)` is a pure function that runs on the server for the first paint and in the browser against live quotes, so a breakout appears, or fades, the moment the price crosses the level. Both are in `app/lib/market/signals.ts` and are unit-tested.
- **Wording:** titles state what happened ("At a 30-day high", "Down 4 days in a row"), never what to do. Every signals card carries "Factual events from simulated market data. Not investment advice."
- **Where:** a "Market signals" card on the overview (the strongest six across the market) and a "Signals" card on each stock page. A quiet stock says so rather than inventing something.

## Alternatives considered

- **A news API**: an extra outside dependency, and its headlines would contradict the simulated prices.
- **Generated headlines**: invented news about real companies; ruled out.
- **Server-only signals**: simpler, but they would go stale between page loads, while prices on the same screen update every second.

## Consequences

Signals cost about 30–50 ms per request for the whole market (a year of daily candles for 20 stocks), cached per request with React `cache()`. Price alerts would build on the same `deriveSignals`. With real market data only `computeFacts` would change.
