---
name: verify
description: Run the full quality gate (lint, typecheck, format check, tests, production build, end-to-end and accessibility tests) and fix what fails. Use before calling any task done, before committing, or when asked to "verify", "check" or "make sure it works".
---

# Verify

Run these in order and stop at the first failure, then fix it and start again from that step:

1. `pnpm lint`
2. `pnpm typecheck`
3. `pnpm format:check`. If it fails, run `pnpm format` and review the diff. Don't hand-format.
4. `pnpm test` (unit and component tests).
5. `pnpm build`. With Cache Components, a build error about uncached data outside `<Suspense>` means a component reads request-time data (cookies, searchParams, `Date.now()`) without a boundary. Fix the boundary; don't disable the feature. Also watch the build log for "encountered the unstable value": it means request-time data is read during prerendering; `await io()` first.
6. `pnpm test:e2e` when the change touches pages, navigation, the proxy, cookies or styling. It runs Playwright and axe against the build from step 5. Read failures with the trace in `test-results/`: a click that "did nothing" is usually a hydration race or a slow server, not a bug to paper over with sleeps.

Rules:

- Never silence a failure with `eslint-disable`, `@ts-ignore`, `any` or a skipped test unless the user agrees. If one is truly needed, add a comment saying why.
- Report the result as a short list: each step passed or failed, plus what you changed to fix it.
- After changing dependencies, also run `CI=true pnpm install --frozen-lockfile`. CI rejects install scripts that are neither allowed nor denied in `pnpm-workspace.yaml`, even though a local install only warns. Prefer denying them (`false`) unless the package truly needs its script.
- If a step fails for a reason outside the change you're working on, say so instead of widening the change.
