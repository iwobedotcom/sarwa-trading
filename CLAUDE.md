@AGENTS.md

# Sarwa Trading: rules for AI agents

A mini trading web app built as a take-home. It has a live stock list (prices over a socket), a stock detail page with a historical chart (1D/1W/1M/1Y/ALL) and a starred watchlist. Treat it as code a team will keep building on.

## Stack

Next.js 16 (App Router, Turbopack, `cacheComponents` + `partialPrefetching`, React Compiler), React 19, TypeScript (strict, `noUncheckedIndexedAccess`), Tailwind CSS v4, pnpm.

The Next.js installed here is newer than most training data. Before using any Next API you are unsure of, read the bundled docs in `node_modules/next/dist/docs/`. In particular: `params` and `searchParams` are Promises, and `proxy.ts` replaces `middleware.ts`. With Cache Components, anything that reads request-time data (`cookies()`, `searchParams`, or `Date.now()` without `'use cache'`) must sit inside a `<Suspense>` boundary. Partial prefetching prerenders with cookies available, so call `await io()` (from `next/cache`) before reading the clock in data functions, as `fetchMarketSnapshot` does.

## Project structure (modelled on vercel/next-learn `dashboard/final-example`)

```
proxy.ts                     adds the language to bare URLs, upper-cases tickers
app/
  [lang]/                    en | ar; every route lives under it
    layout.tsx               root: <html lang dir>, fonts, i18n + theme providers
    (dashboard)/             route group with the sidebar shell
  lib/
    definitions.ts           all shared types
    data.ts                  server data access (try/catch, throw friendly errors)
    actions.ts               'use server' actions, inputs validated with zod
    utils.ts                 pure helpers (formatters)
    market/                  deterministic price engine + symbol catalogue
    realtime/                PriceFeed interface, socket/simulated/fallback feeds, store, hooks
    i18n/                    dictionaries (en, ar), locale routing, plurals
  ui/
    <feature>/               components grouped by feature (markets/, stock/, watchlist/)
    skeletons.tsx  fonts.ts  global.css  button.tsx ...
server/                      mock WebSocket market server (deployed with render.yaml)
e2e/                         Playwright end-to-end + axe tests against the production build
docs/decisions/              decision records (feed the README)
docs/ai-workflow.md          how humans and agents work here, and lessons learned
```

Keep routes thin: a `page.tsx` reads params, composes `app/ui` components and wraps slow parts in `<Suspense>` with a skeleton from `app/ui/skeletons.tsx`.

## Conventions

- Files are `kebab-case.tsx`. Pages and layouts are `export default function Page()` / `Layout()`. Other components use PascalCase names; a default export is fine when a file has one main component.
- Import with the `@/` alias, e.g. `@/app/lib/utils`. Never use deep relative paths (`../../`).
- Use Server Components by default. Add `'use client'` only to the smallest interactive leaf, never to a whole page.
- Keep shareable state in the URL (`?range=1W`, search) rather than React state.
- Every route segment that can fail or 404 gets `error.tsx` / `not-found.tsx`, and every route that streams gets a `loading.tsx` or a Suspense skeleton.
- Style with Tailwind only, using `clsx` for conditional classes and design tokens from `global.css`. Never hard-code hex colours in components.
- Icons come from `@heroicons/react` (24/outline for nav, 20/solid or 16/solid inline).
- Show prices and numbers with `tabular-nums` so digits don't shift as they tick. Format them through `app/lib/utils.ts`, never inline. Geist Mono is only for small technical text such as axis labels.
- Put types in `app/lib/definitions.ts` unless they are private to one module.
- Comments explain _why_, not _what_. No tutorial-style comments.
- Prettier formats everything (single quotes, trailing commas, Tailwind class sorting). A hook runs it after every edit.

## Languages (English and Arabic, right to left)

- Never write UI text in a component. Add it to `app/lib/i18n/dictionaries/en.ts` and `ar.ts` (a test fails if a key is missing). Read it with `await getI18n()` in Server Components and `useI18n()` in Client Components. Use `fill` for placeholders and `plural` for counts (Arabic has six forms).
- Import `Link` from `@/app/ui/link`, never `next/link`: it adds the language to the href. Write hrefs without it (`/stocks/AAPL`).
- Use logical classes so layouts mirror in Arabic: `ms-/me-`, `ps-/pe-`, `start-/end-`, `text-start/end`, `border-s/e`, `rounded-s/e`. Never `ml-`, `pr-`, `left-`, `text-right` and the like. Flip directional arrows with `rtl:rotate-180`.
- Tickers, prices and numbers stay Latin with Western digits. Wrap a displayed ticker in `<bdi>` (and use `isolate()` inside translated sentences), or `2222.SR` reorders in Arabic. Signed values (`-0.5%`) sit in a `dir="ltr"` element, as `ChangeBadge` does. Charts and the ticker tape stay left to right.
- Server Actions can't read the locale: return error codes and let the component translate them.

## Design direction

The app is a dark-first, Atex-style dashboard with a light-mode toggle. The look is restrained and professional: neutral greys, one accent colour, green and red only for price direction. Details we want: price flash on tick, sparklines in list rows, a LIVE badge with connection status, a chart crosshair and tooltip, and a ticker strip. Use only our own name and logo, never brands from the mockups.

The look is modern and sleek. On desktop the app floats as a rounded panel on the canvas. Panels use `surface-card`: surface colour, top sheen, inner highlight and soft shadow. A faint accent `ambient-glow` sits behind content, and the top bar is glassy. Display numbers are large with tight tracking. Build from the existing primitives before writing new markup: `Card`/`CardHeader`/`Eyebrow` (`app/ui/card.tsx`), `ChangeBadge`, `SegmentedControl` (link-based, so state stays in the URL), `IconButton`, `LiveIndicator`, `Sparkline`, `StockAvatar` and `StarButton` (`app/ui/watchlist`; wrap it in `StarToggle` when the server must look up the starred state).

Accessibility is required: visible focus, labelled icon buttons, `aria-live` regions used sparingly, and nothing animated under `prefers-reduced-motion`.

## Workflow

1. Plan before coding anything non-trivial, and work in small commits, one concern each.
2. When you make a decision worth explaining, record it with the `log-decision` skill.
3. Before calling work done, run the `verify` skill (lint, typecheck, format, tests, build, and `pnpm test:e2e` when pages, navigation, cookies or styling change) and fix what it reports. Fix flaky browser tests from their traces, never with sleeps.
4. Never commit secrets or `.env` files. Prefer the existing dependencies; any new one must be justified in a decision record.
