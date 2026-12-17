# Sarwa Trading

A mini trading web app: live stock prices streamed over a socket, a detail page for each stock with historical charts (1D, 1W, 1M, 1Y, ALL), and a starred watchlist.

> Work in progress. This README will be completed in the final step with setup instructions, the decisions behind the build, and the AI workflow.

## Quick start

Requires Node.js 24+ and pnpm.

```bash
pnpm install
pnpm dev
```

## Scripts

| Script           | What it does                                                          |
| ---------------- | --------------------------------------------------------------------- |
| `pnpm dev`       | Start Next.js and the mock market feed (ws://localhost:4001) together |
| `pnpm dev:web`   | Start only Next.js                                                    |
| `pnpm feed`      | Start only the mock market feed                                       |
| `pnpm build`     | Production build                                                      |
| `pnpm lint`      | ESLint                                                                |
| `pnpm typecheck` | Generate route types and run `tsc`                                    |
| `pnpm format`    | Format everything with Prettier                                       |
| `pnpm test`      | Unit and integration tests (Vitest)                                   |
| `pnpm check`     | Lint, typecheck, format check and tests together                      |

## Docs

- [Decision records](docs/decisions/README.md)
- [AI workflow](docs/ai-workflow.md)
- [Rules for AI agents](CLAUDE.md)
