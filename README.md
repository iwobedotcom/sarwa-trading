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

| Script           | What it does                              |
| ---------------- | ----------------------------------------- |
| `pnpm dev`       | Start the dev server (Turbopack)          |
| `pnpm build`     | Production build                          |
| `pnpm lint`      | ESLint                                    |
| `pnpm typecheck` | Generate route types and run `tsc`        |
| `pnpm format`    | Format everything with Prettier           |
| `pnpm check`     | Lint, typecheck and format check together |

## Docs

- [Decision records](docs/decisions/README.md)
- [AI workflow](docs/ai-workflow.md)
- [Rules for AI agents](CLAUDE.md)
