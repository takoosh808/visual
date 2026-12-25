import fc from "fast-check";
import { expect, test } from "vitest";
import { replay, startSession } from "../src/public.js";

test("records follow attempt IDs across refusals and branch edits", () => {
  fc.assert(
    fc.property(
      fc.constantFrom("A", "B"),
      fc.integer({ min: 1, max: 100_000 }),
      fc.integer({ min: 1, max: 100_000 }),
      (from, cents, extra) => {
        const to = from === "A" ? "B" : "A";
        const opening = { A: 0, B: 0, [from]: cents };
        const first = { id: 91, from, cents: cents + extra };
        const back = { id: 4, from: to, cents };
        const last = { id: 36, from, cents };
        const attempts = [first, back, last];
        const root = startSession({ opening, attempts });
        const original = root.inspect();
        expect(original.completed).toEqual([{ ...last, to }]);
        expect(original.declined).toEqual([first.id, back.id]);

        const branch = root.experiment(attempts.length);
        const replacement = { ...first, cents };
        const edited = branch.replace(0, replacement);
        expect(edited.completed).toEqual([
          { ...replacement, to },
          { ...back, to: from },
          { ...last, to },
        ]);
        expect(edited.declined).toEqual([]);
        expect(edited.balances).toEqual(original.balances);
        expect(branch.inspect()).toEqual(
          replay({ opening, attempts: [replacement, back, last] }),
        );
        expect(root.inspect()).toEqual(original);
      },
    ),
    { seed: 42, numRuns: 300 },
  );
});
