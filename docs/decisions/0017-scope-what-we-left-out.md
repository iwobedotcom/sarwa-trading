# 0017. Scope: what we deliberately left out

- Status: Accepted
- Date: 2026-12-17

## Context

The brief asks for three features: a live stock list, a stock page with a chart, and a watchlist. A real trading app has far more. We weighed each of the items below during the build and chose not to do them. Writing that down shows the cuts were deliberate, records why, and points at where each one would plug in, so the next person doesn't have to rediscover it.

The rule for this list: only things we genuinely weighed, each with the place in the code that is ready for it.

## Decision

We built the three features in depth (live updates, stale-price handling, accessibility, two languages, six markets, tests in a real browser) rather than adding breadth. Left out:

- **Real market data.** Exchange data is licensed and paid for per user, and the brief allows a mock. Everything reads prices through the `PriceFeed` interface (record 0004) and `app/lib/data.ts`, so a provider means one new feed and one data function, with no component changes. The browser fallback (record 0019) would be removed, because with real data there is nothing honest to fall back to.
- **Accounts and a synced watchlist.** These need authentication and a database, which is a project in itself. The watchlist sits behind `fetchWatchlist` and the `setStarred` Server Action (record 0005), so moving it to a database changes those two functions only.
- **Trading, orders and a portfolio.** Order types, fills, balances, KYC and disclosures make up a large, regulated domain. It would be a feature slice of its own (`app/ui/trade/`, its own actions and data), next to the existing ones.
- **News.** A real news feed would contradict our simulated prices, and generated headlines about real companies would be misleading. Market signals (record 0013) cover "what's happening" truthfully, from the same data the prices come from.
- **Price alerts and push notifications.** These need background jobs, delivery channels and permission flows. The signals engine already detects the events an alert would fire on.
- **Market hours, weekends and holidays.** Every market trades around the clock in the engine, so the demo is always live, and the sidebar says so. Real sessions (the UAE trades Monday to Friday, for example) need a trading calendar per market in the engine and gaps in the charts.
- **More languages.** We ship English and Arabic, the languages Sarwa offers (record 0016). Others, such as Hindi or Japanese, need a native review to avoid visible mistakes, and finance apps in those markets mostly default to English. Adding one is a dictionary file and a `LOCALES` entry.
- **Mainland China.** We added Japan instead: mainland A-shares are largely closed to foreign retail investors. Hong Kong (Tencent, Alibaba) would be a catalogue-only addition (record 0014).
- **Crypto.** We kept the focus on stocks and ETFs. The model already has an `assetClass`, so crypto is catalogue entries plus a filter (record 0008).
- **Scaling the feed server.** One instance with backpressure and connection limits is plenty for a demo. More instances would share ticks through Redis pub/sub; clients wouldn't change.

## Alternatives considered

- **Build some of these shallowly** (a fake order ticket, stub news): more surface, but each would be the weakest part of the app and would distract from the three features the brief asks for.
- **Leave the list out of the docs**: reviewers then can't tell a deliberate cut from something we didn't think of.

## Consequences

The README's "Scope and what's next" table summarises this record. When one of these is built, its line moves out of this record and into a decision record of its own.
