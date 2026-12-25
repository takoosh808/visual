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
export { attempt, scenario };
export type History = z.infer<typeof scenario>;
export type Fork = {
  parentId: number;
  original: History["attempts"];
  current: History["attempts"];
};
const notes = z.array(z.string());
const options = z.strictObject({ selectedNotes: notes.default([]) });
const archive = z
  .strictObject({
    version: z.literal(1),
    rules: z.literal("internal-usd-v1"),
    root: scenario,
    forks: z.array(
      z.strictObject({
        parentId: z.int().nonnegative(),
        original: scenario.shape.attempts,
        current: scenario.shape.attempts,
      }),
    ),
    notes,
  })
  .superRefine(({ forks, root }, ctx) => {
    const lengths = [root.attempts.length];
    for (const fork of forks) {
      const parentLength = lengths[fork.parentId];
      if (
        parentLength === undefined ||
        fork.original.length > parentLength ||
        fork.current.length < fork.original.length
      )
        ctx.addIssue({
          code: "custom",
          message: "Invalid branch ancestry or length",
        });
      lengths.push(fork.current.length);
    }
  });
const text = z.string().max(1000000);
export function encode(root: History, forks: Fork[], selection: unknown) {
  const { selectedNotes } = options.parse(selection);
  return text.parse(
    JSON.stringify({
      version: 1,
      rules: "internal-usd-v1",
      root,
      forks,
      notes: selectedNotes,
    }),
  );
}
export function decode(value: unknown) {
  const parsed: unknown = JSON.parse(text.parse(value));
  return archive.parse(parsed);
}
