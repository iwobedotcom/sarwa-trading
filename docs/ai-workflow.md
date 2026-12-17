# AI workflow

Sarwa Trading was built pairing with an AI coding agent (Claude Code). This file explains how that work was organised so it can be reviewed and repeated.

## Roles

- **Human:** owns the product decisions: scope, which design direction to take from the candidate mockups, which conventions to follow. Reviews every step.
- **Agent:** does the research, proposes options with a recommendation, implements in small commits, and runs the quality gate before handing work back.

## How each step ran

1. **Brief, then discussion, then plan.** We read the take-home brief together, agreed the scope (the three required features done very well, nothing more), and wrote an architecture and build plan before any code.
2. **Choosing a reference.** The human chose `vercel/next-learn` `dashboard/final-example` as the house style. The agent read it file by file and wrote its conventions into `CLAUDE.md`, noting where we deliberately go further than it.
3. **Choosing a design.** The human provided three dashboard mockups. The agent compared them against the brief and recommended a base plus specific borrowed details. The human made the final call (decision 0003).
4. **Building in steps.** Each step of the plan is one or more small, focused commits. The steps are: foundations, design system, market engine, realtime client, markets page, stock detail, watchlist, polish, docs and e2e tests.

## Guardrails in the repo

| Piece                           | What it does                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `CLAUDE.md` (+ `AGENTS.md`)     | Rules for agents: stack, structure, conventions, design direction, workflow             |
| `.claude/skills/verify`         | Lint, typecheck, format, tests, build. Required before anything is called done          |
| `.claude/skills/new-component`  | Checklist for adding components the project's way                                       |
| `.claude/skills/log-decision`   | Writes decision records to `docs/decisions/`                                            |
| `.claude/hooks/format-file.mjs` | Runs Prettier on every file the agent edits                                             |
| `.claude/settings.json`         | Allows safe commands without prompting; blocks reads of `.env` files                    |
| `AGENTS.md` / bundled Next docs | Points the agent at the docs for the installed Next.js version, not older training data |

## Lessons

These are filled in as we go, and summarised in the README at the end.
