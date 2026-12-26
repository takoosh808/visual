# Visual development cycles

Use this workflow for requested cycles. Keep the owner’s scope, peer boundaries and review rights in AGENTS.md.

## Start from evidence

Start a new coordinator session with the current goal and a compact handoff when available. In a continuing session, work from the current diff and verified handoff. Recheck the base, active worktrees, open PRs and relevant contracts before relying on prior results. Preserve unresolved decisions and ask when the owner’s input is required.

Use fresh context for independent work when agents are requested. Independent peers agree on ownership through existing PR claims. For requested subagents, pass each one the goal, owned paths, base or dependency, relevant constraints, acceptance test and any unanswered question. Point to the authoritative files instead of copying history. Use shared context when a task genuinely depends on it.

## Spend effort where it changes the result

- Agree on one owner per investigation. Share its inputs, revision and result. Keep independent review for policy and shared boundaries, and reproduce uncertain or consequential findings.
- Read the relevant contract, caller and nearest test first. Expand when evidence requires it. Batch independent read-only checks. Return concise results and inspect full diagnostics on failure.
- Keep tool output local when possible. Report the change, evidence, limitations and dependencies. Avoid repeated status polls and reprinting logs. Never truncate a failure into a passing result.
- Keep a short handoff in the existing PR or final response. Include the goal, decisions, revision, changed paths, checks, unresolved risks and next verification. Exclude personal data, private session identifiers and machine paths from public artifacts.

## Check quality and usage together

Keep focused regression checks, the full repository gate on each changed branch, integration against the latest base, browser journeys for affected behavior, accessibility checks and required review. Preserve screenshots for visible changes. A change in the base, dependencies or relevant code invalidates earlier evidence for that scope.

For comparable cycles, record elapsed time and separate uncached input, cached input and output for the coordinator and participating agents when available. Use counter deltas over the same interval, count each session once and label partial measurements. Keep account usage percentages separate from token counts and billing. Report unavailable metrics honestly.

Compare checks passed, skipped checks, missed requirements, regressions and rework alongside usage. If a shorter handoff causes missed context, restore that context and rerun affected checks. Never skip verification to hit a usage target. Pause after the requested cycle.
