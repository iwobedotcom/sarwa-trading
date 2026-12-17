# AI workflow

Sarwa Trading was built pairing with an AI coding agent: Claude Code, in VS Code. This file explains how that work was organised and what we learned, so it can be reviewed and repeated.

## Roles

- **Human:** owns the product decisions: scope, which design direction to take from the candidate mockups, which conventions to follow, what to add and what to leave out. Looks at the running app, reviews every step and approves every push.
- **Agent:** does the research, proposes options with a recommendation, implements in small commits, runs the quality gate before handing work back, and writes down the decisions.

## How each step ran

1. **Brief, then discussion, then plan.** We read the take-home brief together, agreed the scope, and wrote an architecture and build plan before any code.
2. **Choosing a reference.** The human chose `vercel/next-learn` `dashboard/final-example` as the house style. The agent read it file by file and wrote its conventions into `CLAUDE.md`, noting where we deliberately go further than it.
3. **Choosing a design.** The human provided three dashboard mockups. The agent compared them against the brief and recommended a base plus specific borrowed details. The human made the final call (decision 0003).
4. **Building in steps.** Each step is one or more small commits, one concern each, ending with the full quality gate and a push the human approved:
   - foundations and CI, then the design system;
   - the price engine and the feed server, then the realtime client;
   - the markets page, the stock page and the watchlist (the brief's three features);
   - robustness: stale prices, feed server limits, cross-tab sync, security headers;
   - breadth the human asked for: market signals, six markets, recently viewed and activity, English and Arabic;
   - component, end-to-end and accessibility tests, deployment, and docs.
5. **Pausing to talk.** Between steps the human asked open questions ("why not crypto?", "should we have more than 20 stocks?", "what are we missing against the brief?"). The agent answered with trade-offs and a recommendation, the human decided, and the decision went into a record.

## Guardrails in the repo

| Piece                           | What it does                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `CLAUDE.md` (+ `AGENTS.md`)     | Rules for agents: stack, structure, conventions, design, languages, workflow            |
| `.claude/skills/verify`         | The quality gate, required before anything is called done                               |
| `.claude/skills/new-component`  | Checklist for adding components and routes the project's way                            |
| `.claude/skills/log-decision`   | Writes decision records to `docs/decisions/`                                            |
| `.claude/hooks/format-file.mjs` | Runs Prettier on every file the agent edits                                             |
| `.claude/settings.json`         | Allows safe commands without prompting; blocks reads of `.env` files                    |
| `AGENTS.md` / bundled Next docs | Points the agent at the docs for the installed Next.js version, not older training data |

Outside the repo, the agent ran with Claude Code's permission checks on (an accidental `git stash` was stopped by them), asked before every push, and used a git identity set for this repository only.

## Lessons

**1. When the agent makes a mistake, fix the rules, not only the code.**
A dependency's install script passed locally but failed CI, because pnpm only warns about unapproved scripts locally and errors in CI (`cbf84bd`). The fix went into the code, and a line went into the `verify` skill so the agent checks it every time (`8a03d98`). The same happened later with prerendering errors, the end-to-end suite, and the i18n rules that went into `CLAUDE.md` and the `new-component` skill. Each rule in those files exists because something went wrong once.

**2. Point the agent at the installed docs, not its memory.**
Next.js 16 changes a lot (`proxy.ts` instead of middleware, `params` as Promises, Cache Components, `next/root-params`). `AGENTS.md` sends the agent to the docs bundled in `node_modules` first. That avoided whole classes of outdated code. It didn't avoid everything: reading the clock during prerendering still slipped through, and the build log and the end-to-end run caught it (`93852d3`).

**3. Browser tests find what unit tests can't.**
The first Playwright and axe run found three real accessibility bugs: two contrast failures and a link nested inside the chart's `role="img"` (`aab03c2`, `76a8512`). A page redirecting to itself on case-insensitive file systems only showed up by running the app on Windows (`1138362`). Neither would have been found by testing functions in isolation.

**4. Ask the agent to audit the work against the brief.**
Near the end the human asked: "Are there features we're missing against the requirements?" The agent re-read the code and found that `pnpm start` ran the feed server, but the production build never connected to it, so a reviewer could see moving prices with no socket at all (`5679867`). Every test passed, because the tests had been written with the same assumption. A fresh look at the requirements found it; more tests of the same kind wouldn't have.

**5. A flaky test is a finding, not something to retry.**
The first end-to-end runs failed now and then. Reading the Playwright traces showed two separate causes: clicks before React had hydrated, and too many browsers sharing one server. The fixes were a fixture that waits for a hydration signal and a cap on workers, not sleeps or retries (`c15543c`). A unit test creeping towards its timeout as the catalogue grew was treated the same way (`47a0425`).

**6. Realistic data sizes break assumptions.**
Going from 20 stocks to 207 made one page subscribe to more symbols than the feed server's rate limit allowed, and the socket kept disconnecting (`7cc43b2`). The protocol had been tested, but never at the size the app actually uses. Subscriptions are now batched and chunked.

**7. Human eyes on the running app catch what no check does.**
"The UI is not modern and sleek at all" led to the redesign (`833fd02`). Screenshots of a clipped dropdown that also shifted the page, and of long tickers overlapping in the stat cards, led to `b121dac` and `1619b08`. Lint, types and tests all passed in each case. The agent can check behaviour; judging whether it looks and feels right stayed with the human.

**8. The agent's first answer isn't the final one.**
Several outcomes changed because the human disagreed or added context:

- The first market picker was a row of country links. The human didn't like it, and it became a dropdown with flags (`e00b24b`).
- The agent suggested keeping one search box; the human kept both and asked for clearer wording instead (`28d5f08`).
- The agent recommended Vercel plus a free feed server. The human pointed out that a reviewer might open the demo weeks later, which led to the in-browser fallback for a sleeping server (`4d29dc9`).

The agent recommends; the human decides, and should feel free to say no.

**9. Write decisions down when they're made.**
Nineteen decision records were written during the build, not reconstructed at the end, including one for what we deliberately left out (0017). Writing the README was mostly a matter of linking to them, and every "why" a reviewer might ask already has an answer with the alternatives that were weighed.

## Tools

- **Claude Code** (Claude Opus) in VS Code, with the committed `CLAUDE.md`, skills, hook and settings above.
- **Playwright** traces for debugging failing browser tests; **axe** for accessibility checks.
- **GitHub Actions** for CI; **Vercel** and **Render** for the live demo.
