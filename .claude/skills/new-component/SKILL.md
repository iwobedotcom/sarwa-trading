---
name: new-component
description: Create a UI component or route the project's way (next-learn dashboard conventions, Server Component first, design tokens, accessibility). Use when adding any component under app/ui or any route under app/.
---

# New component

Read `CLAUDE.md` first: its conventions and design direction apply.

## Decide where it lives

- Feature component: `app/ui/<feature>/<name>.tsx` (features: `markets`, `stock`, `watchlist`, `shell`).
- Shared primitive (button, badge, card): `app/ui/<name>.tsx`.
- Loading state: add a matching skeleton to `app/ui/skeletons.tsx`. Don't create a new skeleton file.
- Route: `app/[lang]/(dashboard)/<segment>/page.tsx`, plus `loading.tsx`, `error.tsx` and `not-found.tsx` where they apply.

## Decide server or client

Default to a Server Component. Make it a client component (`'use client'`) only if it needs state, effects, browser APIs, event handlers or live price subscriptions. In that case split out the smallest interactive part and keep the parent on the server.

Live prices: use `LivePrice` / `LiveChangeBadge` (`app/ui/live-price.tsx`) or the `useQuote(symbol, initial)` hook from `app/lib/realtime/hooks.ts`, passing the server-rendered quote as `initial`. Never open a socket inside a component.

## Checklist

- [ ] kebab-case filename; component named in PascalCase; props typed inline or as a named `Props` type
- [ ] imports use `@/`
- [ ] styling uses Tailwind token classes only (no hex), and `clsx` for conditional classes
- [ ] numbers go through `app/lib/utils.ts` formatters and use `tabular-nums`
- [ ] reuse the primitives listed in CLAUDE.md (Card, ChangeBadge, SegmentedControl…) before writing new markup
- [ ] interactive elements are real `<button>`/`<Link>` (from `@/app/ui/link`) with accessible names and visible focus
- [ ] no UI text in the component: strings come from both dictionaries (`getI18n` / `useI18n`)
- [ ] logical spacing and position classes only (`ms-`, `pe-`, `start-`, `text-end`…), checked in Arabic at `/ar`
- [ ] tickers wrapped in `<bdi>`; signed numbers in a `dir="ltr"` element
- [ ] motion respects `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`)
- [ ] loading, empty and error states are handled
- [ ] a page exports `metadata` (or `generateMetadata`)
- [ ] run the `verify` skill
