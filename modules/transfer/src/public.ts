import { z } from "zod";
import {
  attempt,
  scenario,
  encode,
  decode,
  type Fork,
  type History,
} from "./portability/archive.js";
function directed(row: z.infer<typeof attempt>) {
  return row.from === "A"
    ? ({ ...row, from: "A", to: "B" } as const)
    : ({ ...row, from: "B", to: "A" } as const);
}

import { compareBalances } from "./reconciliation/compare.js";

export function reconcile(input: unknown, observed: unknown) {
  return compareBalances(
    replay(input).balances,
    scenario.shape.opening.parse(observed),
  );
}

export function replay(input: unknown) {
  return replayValidated(scenario.parse(input));
}

function replayValidated({ opening, attempts }: History) {
  const balances = { ...opening };
  const completed: ReturnType<typeof directed>[] = [];
  const declined: number[] = [];
  for (const row of attempts) {
    const transfer = directed(row);
    const { from, to, cents, id } = transfer;
    if (balances[from] < cents) {
      declined.push(id);
      continue;
    }
    balances[from] -= cents;
    balances[to] += cents;
    completed.push(transfer);
  }
  return { balances, completed, declined };
}

function workspace(root: History, forks: Fork[]) {
  function history(id: number) {
    if (id === 0) return root;
    const fork = forks[id - 1];
    if (!fork) throw new RangeError("Unknown branch");
    return { opening: root.opening, attempts: fork.current };
  }
  function commit(id: number, value: unknown, position?: number) {
    const row = attempt.parse(value);
    const { opening, attempts } = history(id);
    const next =
      position === undefined
        ? [...attempts, row]
        : attempts.with(position, row);
    // Only the changed row can introduce a duplicate. Preserve the schema's exact error.
    const duplicate = attempts.some(
      (entry, index) => index !== position && entry.id === row.id,
    );
    const input = { opening, attempts: next };
    const result = duplicate ? replay(input) : replayValidated(input);
    const fork = forks[id - 1];
    if (fork) fork.current = next;
    else root.attempts = next;
    return result;
  }
  function controls(id: number) {
    function prefix(step: unknown) {
      const attempts = history(id).attempts;
      const count = z.int().min(0).max(attempts.length).parse(step);
      return attempts.slice(0, count);
    }
    return {
      id,
      inspect: () => replay(history(id)),
      inspectStep: (step: unknown) =>
        replay({ opening: root.opening, attempts: prefix(step) }),
      records() {
        const input = history(id);
        const declined = new Set(replay(input).declined);
        return input.attempts.map((row) => ({
          ...directed(row),
          outcome: declined.has(row.id)
            ? ("declined" as const)
            : ("completed" as const),
        }));
      },
      share: (selection: unknown = {}) => encode(history(id), [], selection),
      append: (value: unknown) => commit(id, value),
      experiment(step: unknown) {
        const original = prefix(step);
        forks.push({ parentId: id, original, current: original });
        return branch(forks.length);
      },
    };
  }
  function branch(index: unknown): ReturnType<typeof controls> & {
    replace: (index: unknown, value: unknown) => ReturnType<typeof replay>;
  } {
    const id = z.int().positive().max(forks.length).parse(index);
    return {
      ...controls(id),
      replace(position: unknown, value: unknown) {
        const attempts = history(id).attempts;
        const i = z
          .int()
          .min(0)
          .max(attempts.length - 1)
          .parse(position);
        return commit(id, value, i);
      },
    };
  }
  return {
    ...controls(0),
    branch,
    shareTimeline: (selection: unknown = {}) => encode(root, forks, selection),
    compare: () =>
      Array.from({ length: forks.length + 1 }, (_, id) => {
        const fork = forks[id - 1];
        return {
          id,
          parentId: fork?.parentId ?? null,
          step: fork?.original.length ?? 0,
          origin: replay({
            opening: root.opening,
            attempts: fork?.original ?? [],
          }),
          outcome: replay(history(id)),
        };
      }),
  };
}
export function startSession(input: unknown) {
  return workspace(scenario.parse(input), []);
}
export function importExperiment(input: unknown) {
  const { root, forks, notes } = decode(input);
  return { session: workspace(root, forks), notes };
}
