# 0006. Commit the AI workflow (CLAUDE.md, skills, hooks)

- Status: Accepted
- Date: 2026-12-17

## Context

The brief encourages using AI and asks to see the setup, not only the result. A setup that lives only in one person's machine isn't reviewable and can't be shared with a team.

## Decision

The AI setup is committed with the code:

- **`CLAUDE.md`**: stack, structure, conventions, design direction and workflow rules. It imports `AGENTS.md`, which Next.js generates to point agents at the docs bundled with the installed version.
- **`.claude/skills/`**: three skills:
  - `verify`, the quality gate
  - `new-component`, for building components the project's way
  - `log-decision`, which writes these decision records
- **`.claude/settings.json`**: allows the safe, read-only and quality-check commands; denies reading `.env` files; adds a `PostToolUse` hook (`.claude/hooks/format-file.mjs`) that runs Prettier on every file the agent edits.
- **`docs/ai-workflow.md`**: how the human and the agent worked together.

## Alternatives considered

- **Prompts only, nothing committed**: produces results that can't be repeated and can't be reviewed.

## Consequences

Whoever picks up the repo next, human or agent, inherits the same rules. When a convention changes, `CLAUDE.md` has to be updated in the same commit.
