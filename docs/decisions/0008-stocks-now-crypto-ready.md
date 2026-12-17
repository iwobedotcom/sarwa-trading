# 0008. Ship stocks now; keep the model ready for crypto

- Status: Accepted
- Date: 2026-12-17

## Context

The brief asks for stocks. Sarwa also offers crypto, so crypto support would be relevant, but crypto behaves differently: it trades 24/7, while stocks trade in sessions. That changes what "1D" means, whether prices tick while a market is closed, and how market status is shown. Doing both properly is real scope, not just more rows.

## Decision

The data model is built around a general `Instrument` with an `assetClass` (`'stock' | 'etf' | 'crypto'`), and the engine, protocol and UI depend only on `Instrument`. The catalogue ships stocks and ETFs across six markets (see 0014), with no crypto yet. The simulated market runs continuously, so the demo is always live, and "change" means the change over the last 24 hours. Crypto is a stretch goal for after the required features are polished: a handful of assets, an asset-class filter and a "24/7" badge.

## Alternatives considered

- **Stocks only, hard-coded**: simpler, but closes off an obvious next step for a Sarwa-style product.
- **Stocks and crypto from the start**: more scope spread across the required features, plus session handling that the brief doesn't ask for.

## Consequences

Adding crypto means adding catalogue entries and, if we want realism, a per-instrument trading schedule. No consumer changes are needed. Real exchange hours (pre-market, close, weekends) are deliberately not simulated, and the README says so.
