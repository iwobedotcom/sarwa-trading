# 0014. Six markets, each in its own currency

- Status: Accepted
- Date: 2026-12-17

## Context

The first version listed 20 US stocks. Sarwa is based in the UAE and its customers invest internationally, so a US-only list undersold the design. More listings also tested the parts that only fail at scale: rendering, live subscriptions and signal cost.

## Decision

- **Markets as data:** `app/lib/market/markets.ts` defines the United States, UAE (DFM, ADX), Saudi Arabia (Tadawul), India (NSE), the United Kingdom (LSE) and Japan (TSE), each with a currency and time zone. Every listing in `instruments.ts` takes its market's currency, so adding a market means adding data, not changing code. About 200 listings: around 120 US stocks across all 11 sectors, 12 US ETFs, and 12–20 well-known names per other market.
- **Tickers:** non-US tickers carry an exchange suffix (`EMAAR.AE`, `2222.SR`, `RELIANCE.NS`, `SHEL.L`, `7203.T`), as most data vendors do, so numeric tickers from Riyadh and Tokyo can't clash and every symbol stays unique in URLs.
- **Currencies:** prices are quoted and rounded in their own currency: AED and SAR to the fils and halala, yen to 0.1 (Tokyo's tick for large caps), and London in pence (GBX, shown as `2,604.50p`), as the LSE quotes. All formatting goes through `formatPrice(symbol, amount)`. Aggregates (breadth, average move, signals) use percentages, so they never mix currencies.
- **One market at a time:** the overview shows one market, chosen with `?market=` in the URL. Sorting by price across currencies would be meaningless, and each market gets its own stats, ticker and signals. Search (⌘K) and the watchlist span all markets.
- **Picking a market:** a dropdown beside the page title shows each country's flag, name, exchanges and currency. The options are links, so the choice stays in the URL and works without JavaScript. A native `<select>` can't show images in its options, and emoji flags render as letter pairs on Windows, so the flags are SVGs from `country-flag-icons` (MIT, no dependencies, only the six flags used are bundled). The same flags mark the market in search results, the table heading and the stock page.
- **Scale:** the table is filtered (Stocks/ETFs, sector) and paginated at 20 rows (`?page=`, the next-learn pattern), so only visible rows stream prices. Signal facts are cached per market per day with `'use cache'`, because they come from completed days only. The WebSocket feed batches subscription changes and splits them into chunks of the protocol's 50-symbol limit. Without that, a large page sent one message per symbol and tripped the server's rate limit, and a reconnect with more than 50 symbols was rejected outright.

## Alternatives considered

- **An "All markets" view**: mixed currencies make price sorting and the stats misleading. Converting with exchange rates would add a source of rates and a conversion that changes the numbers people see.
- **Segmented tabs for markets**: the first version. Six tabs on their own row took space above the ticker, and short names like "Saudi" read poorly. A dropdown scales to more markets.
- **Real trading sessions**: prices would move only during each exchange's hours, with gaps in the charts. More convincing, especially for the UAE (Monday to Friday), but it is a larger change to the engine and charts. For now the feed card notes that every market trades around the clock, and sessions are listed as a next step.

## Consequences

The catalogue is about 200 listings and 213 prerendered pages, which adds a few seconds to the build. The batching fix and the per-day cache matter beyond this feature: any page with many live prices now stays within the server's limits.
