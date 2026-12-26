# Visual · Agent handoff

Read `AGENTS.md` first. Visual is a local-first fintech sandbox for college beginners. Start with **The Journey of $10**. Students predict, try, inspect, recover and solve a new problem independently. Follow the hand-drawn classroom direction in the product brief. Use the owner's visual references and review the pencil animation mockup before settling the layout. Preserve the owner's first learner trial by keeping solutions out of chat.

## Current handoff

The illustrated chapter runs at http://127.0.0.1:4188/. Preserve this origin so existing IndexedDB work remains accessible. Verify the listening process, owner and served build before replacing a preview. Use a separate disposable browser profile for checks.

Cycles 8 through 11 connected the guided lunch payment to deterministic replay and local storage. Handwriting is visual only. Cycle 12 added typed independent practice with explicit saves, retry rounds and feedback. Learners can reopen practice from the paid worksheet. Anyone sharing a browser profile can access its saved notes.

Cycle 13 focuses on investigating a single practice attempt across rounds. Inspect the two account balances before and after that attempt without changing the current round. Use the [observer guide](../curriculum/assessment.md#trace-an-earlier-attempt) after independent work. Automated checks cannot establish learning. Keep the owner's first trial spoiler-free.

## Integration

At cycle 13 kickoff, main was at 8541af7. The chapter depends on #47, #48, #50 and #49 in that order. #51 covers saved experiment recovery and sharing separately. The cycle 13 UI (#52) and observer guide (#53) both depend on #49. Check the live PR bases and latest verification in #53 before continuing. Only the owner reviews and merges.

Run `node tools.mjs check` and the Edge checks from the root of the integrated worktree. The preview uses esbuild 0.25.12 and playwright-core 1.58.2 installed locally in the ignored docs/experiments/chapter-play/dist directory. Run `node docs/experiments/pencil/storage-check.mjs` and `node docs/experiments/pencil/run.mjs --check`. The second command uses an ephemeral port. Without the flag it serves the preview on 4188.

## How we work

Use the [development cycle workflow](development-cycles.md) for focused handoffs, usage measurement and quality checks.

1. Four equal peers own frontend, simulation, infrastructure and learning. Use independent Codex sessions. Each peer works in its own worktree and branch. Run `git fetch origin`, `git worktree list` and `git status -sb`. Verify the absolute worktree before editing.
2. Check open PRs and claim a distinct task. Message affected peers directly. Agree on contracts and one writer per shared file before editing. Isolate fixtures and ports.
3. Follow official API docs, strict types and feature folders. Decide reversible details independently. Ask about missing requirements, major architecture, costs or scope changes.
4. Run focused tests and `node tools.mjs check`. Verify integration against the latest base. Open a small PR with evidence, limitations, dependencies and screenshots for UI changes. Leave review and merging to the owner.
5. The owner monitors usage. Run only the requested cycle and pause afterward.
