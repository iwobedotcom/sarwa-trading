# 0002. Follow the next-learn dashboard's structure and conventions

- Status: Accepted
- Date: 2026-12-17

## Context

A small codebase still needs a predictable layout so a team can find things. Rather than invent one, we adopted a well-known, idiomatic App Router structure.

## Decision

We follow [vercel/next-learn `dashboard/final-example`](https://github.com/vercel/next-learn/tree/main/dashboard/final-example):

- Code lives under `app/`. `app/lib/` holds `definitions`, `data`, `actions` and `utils`; `app/ui/` holds components grouped by feature.
- Routes stay thin, and slow parts stream in behind `<Suspense>` with skeletons.
- State that should survive a link lives in URL search params.
- Files are kebab-case, imports use the `@/` alias, and styling is Tailwind with `clsx`.

Where the reference takes a teaching shortcut, we go further. We add linting, formatting, a stricter tsconfig and tests, use a real chart library instead of hand-drawn bars, pin versions, and drop the tutorial comments. Domain modules that the reference has no equivalent for go in `app/lib/market/` and `app/lib/realtime/`.

## Alternatives considered

- **Feature-sliced `src/features/*`**: scales well for large apps, but it's heavier than this app needs and less familiar to most Next.js developers.

## Consequences

Anyone who knows the official Next.js course will find their way around immediately. As the app grows, `app/lib/` may need splitting into more domain folders.
