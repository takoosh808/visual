<!-- repo-kit:begin -->
# Clarify before inferring

Check the user's instructions, relevant files, and available authoritative facts first. If you would need to assume or infer any missing context, intent, preference, requirement, or decision, stop that part of the work. Say what is known, identify the gap, and ask a specific clarifying question. Wait for the user's answer before proceeding with anything dependent on it. Silence, elapsed time, precedent, and likely defaults are not consent. In unattended runs, report the question as a blocker. Continue only independent work. Respect explicit delegation within its stated scope.

## Engineering decisions

- Start with the owning module, public contract, callers and nearest behavioral tests. Read further only to resolve a specific dependency. Check existing architecture and guardrails before expanding it.
- Give each business rule one owner. Keep implementations private. Cross boundaries only through permitted public interfaces and contracts. Validate external data at entry with a schema such as Zod. Use strict types to rule out invalid states. Keep effects in adapters so domain behavior is reproducible.
- For concurrent tasks, isolate branches and worktrees, fixtures and ports. Coordinate shared contracts, migrations and lockfiles before editing. Verify the integrated change against the latest base.
- Reproduce defects first. Find the decision that permitted the failure, search for similar cases, and demonstrate a regression test failing before the fix and passing after it. Capture inputs, clock, seed and replay path where relevant. Keep build outputs and traces outside source control.
- Treat executable constraints as institutional memory. Turn confirmed recurring failures into types, tests or lint rules. Distinguish personal preferences from project constraints and general principles. Check counterexamples before generalizing. Give approved exceptions an owner and expiry. Ask before saving inferred preferences or changing skills.
- Preserve safeguards. Never weaken tests, suppress diagnostics or raise a baseline to pass. Request independent review for policy changes. No unsolicited Markdown, justification files or generated clutter. Comment only on essential, non-obvious constraints.

## Pick the smallest useful verification

Inspect local scripts and CI first. Use the repository's actual commands. In a Repo Kit starter, run these from the root with `node tools.mjs` followed by the command below.

- `build` checks TypeScript project references. `lint` catches unsafe operations. `architecture` checks dependency boundaries and cycles.
- `test` runs Vitest. Use examples for known outcomes, fast-check for invariants and generated command sequences for stateful behavior. Preserve minimized counterexamples. Use `exec vitest run <file>` for a focused loop.
- `check` runs build, lint, architecture, tests and Prettier. Run the full project gate before completion. Confirm the actual behavior and report any skipped or failing checks.
- For browser journeys use Playwright when installed. Reserve Bombadil for isolated exploration and Stryker for weak test detection. Consider XState for complex transitions, Quint or TLA+ for risky protocols and Lean for proof obligations. Replay model failures against real code. Verify availability before using optional tools.

## Skill selection

Use the session's skill catalog. Start with one relevant skill and read its SKILL.md only when needed. Add another only for a distinct unresolved problem. Respect explicit-invocation restrictions, file permissions and the user's scope. If a required skill is missing, report the gap.

- Trace a defect with `diagnosing-bugs`. Improve a module boundary with `codebase-design`. Resolve ambiguous domain terms with `domain-modeling`. Verify external claims with `research`. Review a finished diff with `code-review`.
- Suggest explicit requests when useful. Use `$architect` before a consequential design choice, `$tdd` for a behavior-first change, `$blast-radius` before a shared API change, `$statechart` for model inspection or `$software-factory` for workflow design.
- Request `$recall` for scoped historical context, `$reflect` after a durable correction or `$automate-me` for recurring personal workflows. Keep history out of routine prompts. Confirm conclusions against current code.
<!-- repo-kit:end -->

## Owner-approved delegation for Visual

Build the first polished fintech chapter as a local-first browser sandbox with an independently testable simulation. Follow the product brief, confirmed decisions and chapter goals. Use the owner's classroom mockup when available. Introduce Python only after browser feasibility and isolation checks.

Within that scope, choose reversible implementation and design details independently. Research and select libraries, consult official documentation for the functions used, and document consequential choices. Organize each website capability in its own folder within the established module boundaries. Keep strict types, tests and all repository safeguards intact. Resolve underlying causes and prioritize correctness, educational value, maintainability and polish.

Ask before changing product direction, making consequential architectural commitments, incurring costs, or taking destructive or irreversible actions beyond the approved Git workflow. Surface conflicting requirements, significant contrary evidence and missing decisions. Continue independent work while awaiting answers. The clarification rule applies outside delegated choices.

Maintain Markdown only in docs/PRD.md, docs/product-brief.md and the docs/research/, docs/decisions/, docs/experiments/ and docs/curriculum/ directories. Obtain explicit permission for other Markdown edits, including future changes to this file.

Create small, reviewable branches and pull requests. Include purpose, changes, checks, limitations and screenshots for visible changes. Continue independent work while reviews are pending. Identify dependencies in stacked pull requests. Leave final pull request review, approval and merging to the owner. Never push feature changes directly to main.

For requested development cycles, read docs/decisions/development-cycles.md before planning.

## Independent peer sessions

Four independent Codex sessions share responsibility for delivery. Each peer owns a separate worktree, branch, tests and PR. No peer directs the others or approves merges. Never edit from the inherited primary checkout during parallel work. Verify the absolute worktree, branch and current origin/main before starting. Respect the same scoped permissions and repository rules in every session.

- Frontend owns classroom interactions, accessibility and rendering. Wait for the owner's mockup before committing to a layout.
- Simulation owns deterministic financial behavior, mathematical invariants and replay.
- Infrastructure owns browser storage, Python execution boundaries and build tooling.
- Learning owns curriculum, assessments and learning evidence.

Use the open GitHub PR list and the scope register in docs/decisions/team-work.md to check for overlap. For new work, claim the task and paths in a draft PR before overlapping work begins. If two claims overlap, pause the overlapping edits and agree directly on one owner. Send messages directly between peer sessions for handoffs. Record durable interface agreements in the relevant PR. Never put private thread IDs or machine paths in the public repo.

Agree on public contract changes with affected peers before editing. Assign one writer per shared file, including manifests, lockfiles, root configs and workflow files. Isolate fixtures and use separate ephemeral ports. Request peer review of shared boundaries and policy changes. Run the full gate against the latest base and disclose conflicts or outstanding dependencies. Target main unless a dependency requires stacking. Recheck the base after a dependent PR merges. Only the owner can authorize final review and merge.
