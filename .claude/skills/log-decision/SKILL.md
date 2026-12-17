---
name: log-decision
description: Record a technical or product decision as a short decision record in docs/decisions/. Use whenever a choice is made between real alternatives (library, architecture, scope cut, UX trade-off) or the user says "log/record this decision".
---

# Log a decision

Decision records are the source for the README's "Decisions" section, so keep them short and honest.

1. Find the next number: list `docs/decisions/` and add 1 to the highest `NNNN-*.md`.
2. Create `docs/decisions/NNNN-short-kebab-title.md` using this template:

```md
# NNNN. Title in sentence case

- Status: Accepted
- Date: YYYY-MM-DD

## Context

What problem or constraint forced a choice. 2–4 sentences.

## Decision

What we chose, stated plainly.

## Alternatives considered

- **Option**: why not.

## Consequences

What this makes easier, what it costs, and what would make us revisit it.
```

3. Add a line to the index in `docs/decisions/README.md`.
4. If the decision replaces an earlier one, set the old record's status to `Superseded by NNNN`. Don't delete it.
