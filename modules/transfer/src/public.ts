import { z } from "zod";

const opening = z
  .strictObject({ A: z.int().nonnegative(), B: z.int().nonnegative() })
  .refine(
    ({ A, B }) => Number.isSafeInteger(A + B),
    "Combined cents exceed safe precision",
  );
const attempt = z.strictObject({
  id: z.int().positive(),
  from: z.enum(["A", "B"]),
  cents: z.int().positive(),
});
const scenario = z.strictObject({
  opening,
  attempts: z
    .array(attempt)
    .refine(
      (rows) => new Set(rows.map((row) => row.id)).size === rows.length,
      "Duplicate attempt ID",
    ),
});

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
  const { opening: balances, attempts } = scenario.parse(input);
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

type TimelineEntry = {
  parentId: number | null;
  step: number;
  origin: ReturnType<typeof replay>;
  inspect: () => ReturnType<typeof replay>;
};

function sessionFor(
  input: unknown,
  timeline: TimelineEntry[],
  parentId: number | null,
) {
  const history = scenario.parse(input);
  const id = timeline.length;
  const inspect = () => replay(history);
  const step = parentId === null ? 0 : history.attempts.length;
  timeline.push({
    parentId,
    step,
    inspect,
    origin: replay({ ...history, attempts: history.attempts.slice(0, step) }),
  });
  function experiment(step: unknown) {
    const count = z.int().min(0).max(history.attempts.length).parse(step);
    const copy = {
      opening: history.opening,
      attempts: history.attempts.slice(0, count),
    };
    return sessionFor(copy, timeline, id);
  }
  return {
    id,
    inspect,
    append(value: unknown) {
      const next = [...history.attempts, attempt.parse(value)];
      const result = replay({ ...history, attempts: next });
      history.attempts = next;
      return result;
    },
    experiment,
    replace(index: unknown, value: unknown) {
      const position = z
        .int()
        .min(0)
        .max(history.attempts.length - 1)
        .parse(index);
      const next = history.attempts.with(position, attempt.parse(value));
      const result = replay({ ...history, attempts: next });
      history.attempts = next;
      return result;
    },
  };
}

export function startSession(input: unknown) {
  const timeline: TimelineEntry[] = [];
  const { id, inspect, append, experiment } = sessionFor(input, timeline, null);
  function compare() {
    return timeline.map(({ parentId, step, origin, inspect }, id) => ({
      id,
      parentId,
      step,
      origin: structuredClone(origin),
      outcome: inspect(),
    }));
  }
  return { id, inspect, append, experiment, compare };
}
