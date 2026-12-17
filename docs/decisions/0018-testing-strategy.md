# 0018. Three layers of tests: logic, components, and the real app in a browser

- Status: Accepted
- Date: 2026-12-17

## Context

The app has three kinds of risk. Some logic is pure: the price engine, signals, cookie formats and translations. Some components carry their own interactive state: the optimistic star and the search menu. And some behaviour only exists once everything runs together: Server Components, the proxy, cookies, client navigation, the live feed, right-to-left layout and accessibility. One kind of test can't cover all three cheaply.

## Decision

- **Unit tests (Vitest)** for pure logic, next to the code (`*.test.ts`). They are fast and run on every save and in `pnpm check`.
- **Component tests (Vitest + Testing Library + jsdom)** only for client components with real behaviour: `StarButton` (optimistic flip, rollback on failure, telling other tabs) and the command menu (shortcuts, ranking, keyboard navigation, Arabic routes). Server Actions and the router are mocked at the module boundary. We test what a user sees and does (roles, names, keys), not implementation details.
- **End-to-end tests (Playwright)** in `e2e/`, against `next start` on the production build, with prices pushed by the real mock feed server, as `pnpm start` runs them. They cover prices arriving over the WebSocket, a silent connection flagging prices as stale and recovering, going offline and back, market switching, sorting and paging through the URL, the stock page and chart ranges, ticker canonicalization and 404s, starring with a reload and recent activity, and Arabic with right-to-left layout and language detection.
- **Accessibility checks (axe, through `@axe-core/playwright`)** on eight pages in both themes, failing on any WCAG 2.1 A/AA violation. The first run found three real problems: two contrast failures and a link nested inside the chart's `role="img"`. All three are fixed.
- **Failures are simulated per page, never by stopping the server.** All workers share one feed server, so the stale and offline tests use Playwright's WebSocket routing and offline mode on their own page.
- **Waiting for hydration, not for time.** A shared fixture waits after each `goto` and `reload` until the shell marks `<html data-feed>` from an effect. Clicking earlier can hit a menu that isn't wired up yet. Tests never use fixed sleeps.
- **CI runs both.** The `quality` job runs lint, types, format, unit and component tests and the build. A parallel `e2e` job builds and runs Playwright with Chromium, and uploads the HTML report.

## New dependencies (all dev-only)

- `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`: the standard way to test React components the way users use them.
- `jsdom`: the DOM for component tests. Vitest supports it out of the box.
- `@axe-core/playwright`: Deque's axe engine, the industry-standard automated accessibility checker.

## Alternatives considered

- **Cypress**: similar end-to-end coverage, but Playwright is faster in parallel and has first-class traces. Next.js documents both.
- **Component tests for everything**: most of our components are Server Components, which jsdom can't render faithfully (async, cookies, Cache Components). The browser tests cover them for real.
- **Visual snapshot tests**: they break on every design change and on live prices that never stop moving. Not worth it for this project.
- **Many workers**: one `next start` serves every browser, and each overview page prefetches twenty stock pages. Beyond four workers locally (two in CI) the server became the bottleneck and navigations timed out, so we cap them.

## Consequences

`pnpm test` stays under ten seconds; `pnpm test:e2e` needs `pnpm build` first and takes about a minute. Axe catches only what can be checked automatically, not whether a page makes sense. Keyboard and screen-reader passes are still done by hand. New pages should be added to the list in `e2e/accessibility.spec.ts`.
