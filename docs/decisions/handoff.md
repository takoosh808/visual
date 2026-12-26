# Visual · Agent handoff

Read `AGENTS.md` first. Visual is a local-first fintech sandbox for college beginners. Start with **The Journey of $10**. Students predict, try, inspect, recover and solve a new problem independently. Follow the hand-drawn classroom direction in the product brief. Use the owner's visual references and review the pencil animation mockup before settling the layout. Preserve the owner's first learner trial by keeping solutions out of chat.

## Current handoff

The hand-drawn chapter runs locally at http://127.0.0.1:4188/ from the cycle 11 preview in the chapter worktree. Reload that existing server after preview changes to preserve saved work. Verify its owner and working tree before stopping or replacing it.

Cycles 8?11 connected the illustrated chapter to the deterministic transfer simulation and IndexedDB. The guided page, handwritten answer and ledger resume after browser restarts. Browser tests cover stale tabs, fresh profiles, interrupted writes and fast consecutive strokes. Cycle 9 accelerated drawing and added the pencil cursor. Cycle 10 reduced ink snapshot preparation by sharing completed immutable strokes. Cycle 11 increased drawing speed another 30% and added a cross-check between standalone and saved payment results.

A repeatable performance test found simulation appends 8.3? faster at 2,000 transfers, though both implementations still scale quadratically for very long histories. Saving a synthetic 50,000-point drawing fell from about 29 ms to about 20 ms end to end. The guided chapter itself has only one transfer.

The documented cycle workflow is [development-cycles.md](development-cycles.md). It covers compact handoffs, focused ownership, token accounting and quality checks. The startup pointer is in AGENTS.md.

## Open work

- **#45** persists the workflow and AGENTS.md pointer. It passed the full gate before the final two-line AGENTS.md addition. Recheck the current PR before relying on it.
- **#43** increases worksheet and ledger animation speed by 30%.
- **#44** checks matching balances and receipts in standalone and saved chapters.
- **#42** reduces the cost of preparing large handwriting snapshots.
- The user plans to provide a handwriting sample for the typeface.
- The mockup remains a single guided lunch payment. Handwritten strokes are visual and are not text recognition.

PRs #42?45 are stacked across earlier implementation branches. Check current PR state and merge bases before continuing or asking the owner to review. The owner handles final review and merge. Run the full gate and the relevant Edge checks after integration. Keep the owner?s learner trial spoiler-free. Don?t claim a learner test was conducted unless one was.
## How we work

Use the [development cycle workflow](development-cycles.md) for focused handoffs, usage measurement and quality checks.

1. Four equal peers own frontend, simulation, infrastructure and learning. Use independent Codex sessions. Each peer works in its own worktree and branch. Run `git fetch origin`, `git worktree list` and `git status -sb`. Verify the absolute worktree before editing.
2. Check open PRs and claim a distinct task. Message affected peers directly. Agree on contracts and one writer per shared file before editing. Isolate fixtures and ports.
3. Follow official API docs, strict types and feature folders. Decide reversible details independently. Ask about missing requirements, major architecture, costs or scope changes.
4. Run focused tests and `node tools.mjs check`. Verify integration against the latest base. Open a small PR with evidence, limitations, dependencies and screenshots for UI changes. Leave review and merging to the owner.
5. The owner monitors usage. Run only the requested cycle and pause afterward.

**Suggested next step:** Verify that a saved experiment from #7 can be reopened through #16, edited and reconciled through #14 without losing a branch or sharing private notes.
