# Decision records

Short notes recording the choices made while building Sarwa Trading and the reasons for them. New records are added with the `log-decision` skill (`.claude/skills/log-decision`).

| #                                                    | Decision                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| [0001](0001-nextjs-16-with-cache-components.md)      | Next.js 16 with Cache Components and the React Compiler                 |
| [0002](0002-follow-next-learn-conventions.md)        | Follow the next-learn dashboard's structure and conventions             |
| [0003](0003-dark-first-dashboard-design.md)          | Dark-first dashboard design with a light theme                          |
| [0004](0004-realtime-price-architecture.md)          | Mock WebSocket server behind a swappable `PriceFeed`                    |
| [0005](0005-watchlist-in-a-cookie.md)                | Store the watchlist in a cookie via a Server Action                     |
| [0006](0006-ai-workflow-setup.md)                    | Commit the AI workflow (CLAUDE.md, skills, hooks)                       |
| [0007](0007-theming-with-css-variable-tokens.md)     | Theming with CSS-variable tokens and next-themes                        |
| [0008](0008-stocks-now-crypto-ready.md)              | Ship stocks now; keep the model ready for crypto                        |
| [0009](0009-deterministic-price-engine.md)           | A deterministic, stateless price engine                                 |
| [0010](0010-server-snapshot-then-live.md)            | Render a server snapshot, then hand over to the live feed               |
| [0011](0011-lightweight-charts-for-price-history.md) | Use TradingView Lightweight Charts for price history                    |
| [0012](0012-security-headers.md)                     | Static security headers, keeping Partial Prerendering                   |
| [0013](0013-market-signals.md)                       | Factual market signals derived from the price engine                    |
| [0014](0014-multiple-markets.md)                     | Six markets, each in its own currency                                   |
| [0015](0015-recently-viewed-and-activity.md)         | Recently viewed and your activity, kept in the browser                  |
| [0016](0016-english-and-arabic.md)                   | English and Arabic, with a right-to-left layout                         |
| [0017](0017-scope-what-we-left-out.md)               | Scope: what we deliberately left out                                    |
| [0018](0018-testing-strategy.md)                     | Three layers of tests: logic, components, and the real app in a browser |
| [0019](0019-fallback-to-the-browser-engine.md)       | Fall back to the in-browser engine while the feed server is unreachable |
