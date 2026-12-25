import fc from "fast-check";
import { expect, test } from "vitest";
import { replay, startSession } from "../src/public.js";

const opening = { A: 1500, B: 1000 };
const transfer = fc.record({
  from: fc.constantFrom("A", "B"),
  cents: fc.integer({ min: 1, max: 3000 }),
});

test("nested rewinds preserve fork snapshots as each history grows independently", () => {
  fc.assert(
    fc.property(
      fc.array(transfer, { minLength: 1, maxLength: 10 }),
      fc.nat(),
      fc.nat(),
      transfer,
      transfer,
      transfer,
      (rows, first, second, payment, childPayment, parentPayment) => {
        const attempts = rows.map((row, i) => ({ ...row, id: i + 1 }));
        const outcome = (history: typeof attempts) =>
          replay({ opening, attempts: history });
        const root = startSession({ opening, attempts });
        const prefix = attempts.slice(0, first % (attempts.length + 1));
        const parent = root.experiment(prefix.length);
        const added = { ...payment, id: attempts.length + 1 };
        const extended = [...prefix, added];
        expect(parent.append(added)).toEqual(outcome(extended));

        const inherited = extended.slice(0, second % (extended.length + 1));
        const child = parent.experiment(inherited.length);
        expect(child.inspect()).toEqual(outcome(inherited));

        const id = added.id + 1;
        const childRow = { ...childPayment, id };
        const parentRow = { ...parentPayment, id };
        child.append(childRow);
        parent.append(parentRow);
        root.append(added);

        expect(root.compare()).toEqual([
          {
            id: root.id,
            parentId: null,
            step: 0,
            origin: outcome([]),
            outcome: outcome([...attempts, added]),
          },
          {
            id: parent.id,
            parentId: root.id,
            step: prefix.length,
            origin: outcome(prefix),
            outcome: outcome([...extended, parentRow]),
          },
          {
            id: child.id,
            parentId: parent.id,
            step: inherited.length,
            origin: outcome(inherited),
            outcome: outcome([...inherited, childRow]),
          },
        ]);
      },
    ),
    { seed: 42, numRuns: 300 },
  );
});
