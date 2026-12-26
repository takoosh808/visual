# Visual · Agent handoff

Read `AGENTS.md` first. Visual is a local-first fintech sandbox for college beginners. Start with **The Journey of $10**. Students predict, try, inspect, recover and solve a new problem independently. Keep the playful classroom inside a giant Etch A Sketch. Check for the owner's mockup before deciding layout. Preserve the owner's first learner trial by keeping solutions out of chat.

## Where things stand after cycle 2

At handoff, `origin/main` was `d7ba0ce`. [PRs #5–16](https://github.com/takoosh808/visual/pulls) were open. Check live status before building on them. Start with [#6 for product decisions](https://github.com/takoosh808/visual/pull/6) and [#12 for team rules and Python isolation](https://github.com/takoosh808/visual/pull/12). A temporary integration of #7 and #13–16 passed 20 tests. The classroom still needs integration and learner testing.

## How we work

Use the [development cycle workflow](development-cycles.md) for focused handoffs, usage measurement and quality checks.

1. Four equal peers own frontend, simulation, infrastructure and learning. Use independent Codex sessions. Each peer works in its own worktree and branch. Run `git fetch origin`, `git worktree list` and `git status -sb`. Verify the absolute worktree before editing.
2. Check open PRs and claim a distinct task. Message affected peers directly. Agree on contracts and one writer per shared file before editing. Isolate fixtures and ports.
3. Follow official API docs, strict types and feature folders. Decide reversible details independently. Ask about missing requirements, major architecture, costs or scope changes.
4. Run focused tests and `node tools.mjs check`. Verify integration against the latest base. Open a small PR with evidence, limitations, dependencies and screenshots for UI changes. Leave review and merging to the owner.
5. The owner monitors usage. Run only the requested cycle and pause afterward.

**Suggested next step:** Verify that a saved experiment from #7 can be reopened through #16, edited and reconciled through #14 without losing a branch or sharing private notes.
