# 0001. Next.js 16 with Cache Components and the React Compiler

- Status: Accepted
- Date: 2026-12-17

## Context

The brief asks for a web app that a team will keep building on. We want the current, supported Next.js model rather than patterns that are already being phased out.

## Decision

We use Next.js 16.5 (App Router, Turbopack) with `cacheComponents` and `partialPrefetching` turned on, plus the React Compiler, React 19, TypeScript in strict mode with `noUncheckedIndexedAccess`, Tailwind CSS v4 and pnpm. Dependency versions are pinned, and pnpm's minimum-release-age policy stays on to guard against freshly published malicious packages.

## Alternatives considered

- **Leave Cache Components off (classic caching)**: simpler at first, but the Next docs say Cache Components becomes the default in the next major version, so we'd be building on a model that's on its way out.
- **Vite + React SPA**: lighter, but we'd lose server rendering of the first price snapshot, streaming and Server Actions, which this app uses.

## Consequences

Anything that reads request-time data has to sit inside a `<Suspense>` boundary. That pushes us towards the skeleton-and-stream pattern the reference project already uses. Because the React Compiler handles memoisation, components don't need manual `useMemo`/`useCallback`.
