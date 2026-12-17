# Sarwa Trading

A mini trading app: a live stock list with prices pushed over a WebSocket, a detail page for each stock with a live price and a historical chart (1D, 1W, 1M, 1Y, ALL), and a watchlist of starred stocks that shows up everywhere.

**Live demo: [sarwa-trading.vercel.app](https://sarwa-trading.vercel.app)**

> The feed server runs on a free Render instance that sleeps when idle. If it's asleep, the app computes prices in your browser with the same engine within about 4 seconds, and switches to the socket when the server wakes, usually within a minute. Hover the **LIVE** badge or read the sidebar card to see which source is live. ([Why](docs/decisions/0019-fallback-to-the-browser-engine.md))

![Market overview in dark mode, prices ticking live](docs/screenshots/market-overview-dark.gif)
![Market overview in light mode, prices ticking live](docs/screenshots/market-overview-light.gif)

| Stock detail                                        | Arabic, right to left                                   | Watchlist and activity                            |
| --------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------- |
| ![Stock detail for AAPL](docs/screenshots/AAPL.png) | ![Stock detail in Arabic](docs/screenshots/AAPL-ar.png) | ![Watchlist page](docs/screenshots/watchlist.png) |

## Contents

- [Run it locally](#run-it-locally)
- [What it does](#what-it-does)
- [How it works](#how-it-works)
- [Decisions](#decisions)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [How it was built: AI workflow](#how-it-was-built-ai-workflow)
- [Scope and what's next](#scope-and-whats-next)

## Run it locally

You need **Node.js 24+** (`.nvmrc` pins 26) and **pnpm 12**. The exact version is pinned in `package.json`: run `corepack enable` on Node 24, or `npm i -g pnpm@12` on Node 25 and later, which no longer ship corepack.

```bash
pnpm install
pnpm dev          # Next.js on :3000 and the mock feed server on :4001, together
```

Open [localhost:3000](http://localhost:3000). No `.env` is needed; the defaults work. [`.env.example`](.env.example) lists the optional settings.

| Script                         | What it does                                                       |
| ------------------------------ | ------------------------------------------------------------------ |
| `pnpm dev`                     | Next.js and the feed server, with hot reload                       |
| `pnpm build` then `pnpm start` | Production build, served with the feed server, as in production    |
| `pnpm check`                   | Lint, typecheck, format check, unit and component tests            |
| `pnpm test:e2e`                | Playwright end-to-end and accessibility tests (needs `pnpm build`) |
| `pnpm dev:web` / `pnpm feed`   | Only the app / only the feed server                                |

The first time you run the end-to-end tests, install the browser: `pnpm exec playwright install chromium`.

## What it does

**The three features in the brief**

- **Live stock list.** 207 stocks and ETFs across six markets (US, UAE, Saudi Arabia, India, UK, Japan), each in its own currency. Prices tick every second over a WebSocket and flash on change, with a sparkline per row. You can search, sort and filter by sector; all of it lives in the URL, so a view can be shared.
- **Stock detail.** A live price, key stats (24h range, volume, 52-week high and low), and a chart for 1D, 1W, 1M, 1Y and ALL, as a line or as candles, with a crosshair and tooltip. The last point follows the live price.
- **Watchlist.** Star a stock anywhere: in the table, on its page, or on the watchlist itself. The star flips at once and rolls back if saving fails. The sidebar count, every star on screen and other open tabs all update.

**Beyond the brief** (each has a decision record)

- **Arabic, right to left**, with a language switcher. Sarwa serves the UAE. Tickers and prices stay Latin with Western digits, as on Gulf trading platforms.
- **Six markets** with a picker, including the UAE (ADX and DFM).
- **Stale-price handling.** If the feed drops or goes silent, a banner says so, prices dim, and the app reconnects with backoff and resubscribes.
- **Market signals**: factual events such as 30-day highs, big moves and unusual volume, worded never to read as advice.
- **Recently viewed and your activity**, kept in the browser.
- **Search everywhere** with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> <kbd>K</kbd> or <kbd>/</kbd>, a ticker strip, dark and light themes, and a mobile layout.
- **Accessibility**: keyboard-first, labelled controls, visible focus, reduced motion respected, and WCAG 2.1 AA checked by axe in CI.

## How it works

```
                 ┌──────────── Browser ─────────────┐
                 │  React UI (Server Components +   │
                 │  small client leaves)            │
                 │        │ useQuote(symbol)        │
                 │  ┌─────▼──────────────┐          │
                 │  │ Price store        │ one per tab: ref-counted
                 │  │ (useSyncExternal-  │ subscriptions, per-symbol
                 │  │  Store)            │ listeners, stale watchdog
                 │  └─────┬──────────────┘          │
                 │        │ PriceFeed interface     │
                 │  ┌─────▼──────┐  ┌────────────┐  │
                 │  │ WebSocket  │  │ In-browser │  │
                 │  │ feed       │◄─┤ engine     │ fallback while the
                 │  └─────┬──────┘  └────────────┘  │ server is unreachable
                 └────────┼─────────────────────────┘
          subscribe/ticks │ wss
┌─────────────────────────▼──┐        ┌───────────────────────────────┐
│ Feed server  (server/)     │        │ Next.js 16  (app/)            │
│ ws + /health, origin check,│        │ Partial Prerendering: static  │
│ rate and backpressure      │        │ shell + per-request snapshot  │
│ limits, batched ticks      │        │ Server Actions for the        │
└────────────┬───────────────┘        │ watchlist (httpOnly cookie)   │
             │                        └───────────────┬───────────────┘
             └────────► Deterministic price engine ◄──┘
                        price = f(symbol, time)
```

The ideas that hold it together:

- **One deterministic engine, everywhere.** A price is a pure function of symbol and time ([0009](docs/decisions/0009-deterministic-price-engine.md)). The server-rendered snapshot, the chart history, the feed server and the in-browser fallback all agree to the cent, with no database and no shared state. That is what lets the app swap price sources without a visible jump.
- **The UI only knows a `PriceFeed` interface** ([0004](docs/decisions/0004-realtime-price-architecture.md)). The mock socket, the in-browser engine or a real market-data provider are interchangeable. Swapping in real data means writing one feed and one server-side data function; no component changes.
- **Server first, live after.** Pages are a prerendered shell. Prices are computed per request and streamed into Suspense boundaries, and live client leaves take over from that snapshot without flicker ([0010](docs/decisions/0010-server-snapshot-then-live.md)). Only the smallest interactive parts are client components.
- **Shareable state in the URL** (market, search, sort, page, chart range, language), and per-user state in cookies (watchlist, recent views), so there's no login and no database.

```
proxy.ts        language prefix on bare URLs, upper-case tickers
app/[lang]/     routes (en | ar); pages stay thin and compose app/ui
app/lib/        data access, Server Actions, engine, realtime, i18n, types
app/ui/         components grouped by feature
server/         mock WebSocket market feed
e2e/            Playwright end-to-end and accessibility tests
docs/           decision records, AI workflow, screenshots
```

**Stack:** Next.js 16 (App Router, Cache Components, Partial Prerendering, React Compiler), React 19, TypeScript (strict), Tailwind CSS 4, TradingView Lightweight Charts, `ws`, zod. Conventions follow Vercel's [next-learn dashboard](https://github.com/vercel/next-learn/tree/main/dashboard/final-example) ([0002](docs/decisions/0002-follow-next-learn-conventions.md)).

## Decisions

Every real choice is recorded in [`docs/decisions/`](docs/decisions/README.md) with its context, the alternatives and the consequences. The ones that shape the app most:

| #                                                              | Decision                                                                |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [0001](docs/decisions/0001-nextjs-16-with-cache-components.md) | Next.js 16 with Cache Components and the React Compiler                 |
| [0004](docs/decisions/0004-realtime-price-architecture.md)     | A `PriceFeed` interface, a mock socket server and a client price store  |
| [0005](docs/decisions/0005-watchlist-in-a-cookie.md)           | The watchlist in an httpOnly cookie, changed by a Server Action         |
| [0009](docs/decisions/0009-deterministic-price-engine.md)      | A deterministic, stateless price engine                                 |
| [0012](docs/decisions/0012-security-headers.md)                | Static security headers (CSP, HSTS), keeping Partial Prerendering       |
| [0016](docs/decisions/0016-english-and-arabic.md)              | English and Arabic in the URL, typed dictionaries, no i18n library      |
| [0017](docs/decisions/0017-scope-what-we-left-out.md)          | What we deliberately left out, and where it would plug in               |
| [0018](docs/decisions/0018-testing-strategy.md)                | Three layers of tests: logic, components, the real app in a browser     |
| [0019](docs/decisions/0019-fallback-to-the-browser-engine.md)  | Fall back to the in-browser engine while the feed server is unreachable |

## Testing and quality

- **Unit and component tests** (Vitest, Testing Library): 126 tests for the engine, feeds, reconnects, the price store, cookie formats, translations and plurals, signals, security headers, and the interactive star and search menu.
- **End-to-end tests** (Playwright): 29 tests against the production build with the real feed server. They cover live prices, market switching, sorting and paging, chart ranges, starring across reloads, Arabic and right to left, a silent feed raising the stale banner and recovering, going offline and back, and the fallback taking over and handing back.
- **Accessibility**: axe checks eight pages in both themes for WCAG 2.1 A/AA. It found three real problems, all fixed.
- **CI** ([`ci.yml`](.github/workflows/ci.yml)) runs lint, typecheck, format check, the tests and the build, and in parallel the end-to-end suite, uploading the Playwright report.
- **Strict by default**: TypeScript `strict` with `noUncheckedIndexedAccess`, zod on every Server Action input, defensive cookie parsing, and a feed server with origin checks, connection and rate limits, and backpressure.

## Deployment

The live demo runs the Next.js app on **Vercel** and the feed server on **Render** ([`render.yaml`](render.yaml)).

| Where  | Setting                                                                                             |
| ------ | --------------------------------------------------------------------------------------------------- |
| Vercel | `NEXT_PUBLIC_MARKET_FEED_URL=wss://<feed host>` (built into the app; the CSP allows only that host) |
| Vercel | Install and build commands use `npx --yes pnpm@12.29.0 …`, because Vercel's own pnpm is older       |
| Render | `MARKET_FEED_ALLOWED_ORIGINS=https://<app host>`, so only the app can use the feed                  |

A host that can't run the feed server at all can set `NEXT_PUBLIC_MARKET_FEED_URL=simulated` to run prices in the browser only.

## How it was built: AI workflow

The app was built with **Claude Code** as a pair. I made the product and design calls: scope, the reference conventions, the design direction, what to add and what to leave out. The agent researched, proposed options with a recommendation, implemented in small commits, and ran the quality gate before handing work back. The full write-up is in [`docs/ai-workflow.md`](docs/ai-workflow.md).

The setup is committed, so the next person or agent inherits it ([0006](docs/decisions/0006-ai-workflow-setup.md)):

| Piece                                                                   | What it does                                                                                              |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [`CLAUDE.md`](CLAUDE.md) + [`AGENTS.md`](AGENTS.md)                     | Stack, structure, conventions, design, i18n rules and workflow; points agents at the bundled Next.js docs |
| [`.claude/skills/verify`](.claude/skills/verify/SKILL.md)               | The quality gate the agent must pass before calling anything done                                         |
| [`.claude/skills/new-component`](.claude/skills/new-component/SKILL.md) | How to add a component or route the project's way                                                         |
| [`.claude/skills/log-decision`](.claude/skills/log-decision/SKILL.md)   | Writes the decision records in `docs/decisions/`                                                          |
| [`.claude/settings.json`](.claude/settings.json)                        | Allows the safe commands; blocks reading `.env` files; runs Prettier after every edit via a hook          |

How it ran:

1. **Discuss before building.** We read the brief together, agreed on scope, picked a reference codebase and a design from three mockups, and wrote a step-by-step plan before any code.
2. **Small steps, one concern per commit.** Each step ended with the full gate and a push I approved. `git log` reads as the build story.
3. **Decisions written down as they were made**, not reconstructed at the end. They feed this README.
4. **Tests as a reviewer.** Browser and accessibility tests found real bugs the unit tests couldn't, such as contrast failures and a link nested inside the chart image, and the fix went in before moving on.

## Scope and what's next

What a real trading app would need that this one deliberately doesn't have, and why. The full reasoning is in [0017](docs/decisions/0017-scope-what-we-left-out.md).

| Feature                         | Why not now                                                                                       | Where it plugs in                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Real market data                | Licensed, paid feeds; the brief allows a mock                                                     | A new `PriceFeed` and data function; the UI is unchanged                                      |
| Accounts and a synced watchlist | Needs auth and a database, out of scope for a take-home                                           | Only `data.ts` and `actions.ts` change ([0005](docs/decisions/0005-watchlist-in-a-cookie.md)) |
| Trading, orders and a portfolio | A large, regulated domain of its own                                                              | Its own feature slice next to `markets/`, `stock/` and `watchlist/`                           |
| News                            | Real headlines would contradict simulated prices; made-up ones about real companies would mislead | Market signals fill that role honestly ([0013](docs/decisions/0013-market-signals.md))        |
| Price alerts and push           | Needs background jobs and delivery                                                                | Builds on the signals engine                                                                  |
| Market hours and holidays       | Every market trades around the clock here, and the app says so                                    | A trading calendar in the engine, plus gaps in the charts                                     |
| More languages                  | Each language needs a native review                                                               | One dictionary file and a `LOCALES` entry ([0016](docs/decisions/0016-english-and-arabic.md)) |
| Crypto                          | Kept the focus on stocks                                                                          | The model already has `assetClass` ([0008](docs/decisions/0008-stocks-now-crypto-ready.md))   |
| Scaling the feed server         | One instance is plenty for a demo                                                                 | Redis pub/sub fan-out across instances                                                        |
