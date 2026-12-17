# 0009. A deterministic, stateless price engine

- Status: Accepted
- Date: 2026-12-17

## Context

Mock data must behave like the real thing. Several sources have to agree on the price: the server-rendered first paint, historical charts for 1D–ALL, live ticks from the socket server, and the in-browser fallback feed. A stateful random walk can't give consistent history across processes, and replaying it from a start date is slow.

## Decision

Price is a pure function of `(instrument, time)` (`app/lib/market/engine.ts`). The log price is a drift trend anchored at `basePrice`, plus value noise at 11 time scales from 4 seconds to 3 years. Each layer's amplitude follows `volatility × √period`, as in Brownian motion, so intraday moves match each stock's volatility. The fastest layers are boosted slightly so prices visibly tick. Layers longer than a month are damped to imitate mean reversion. Lattice values come from an integer hash seeded by the symbol.

Built on that:

- `quoteAt` gives the price at a whole second and its change over 24 hours.
- `getCandles` builds OHLC buckets per range (5-minute candles for 1D up to weekly for ALL). The last candle closes at the live price.
- `tradesAt` decides, deterministically, whether a symbol trades in a given tick (about 70% of ticks), so updates arrive irregularly like a real feed.

The socket server (`server/`) uses this engine to broadcast batched ticks once per second, aligned to whole seconds.

## Alternatives considered

- **Seeded random walk replayed from an epoch**: cost grows with time, and the walk drifts without bound.
- **Recorded real market data**: licensing issues, a large repo, and it stops being "live" at the end of the recording.
- **A real market-data API** (Polygon, Finnhub): needs keys and rate limits, and the brief allows mocks. It remains possible later as another `PriceFeed` (decision 0004).

## Consequences

Any process can compute any price instantly and they always agree, which makes the engine easy to test: 29 unit and integration tests cover determinism, realism bounds, candle invariants and the socket protocol. Prices are illustrative and don't follow real company events.
