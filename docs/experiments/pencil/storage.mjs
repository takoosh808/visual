import { openWorkspace } from "workspace";
import { z } from "zod";

const name = "pencil-lunch-v1";
const point = z.tuple([z.number(), z.number()]);
const strokes = z.array(z.array(point).min(1));
const prediction = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("text"),
    text: z
      .string()
      .max(500)
      .refine((text) => text.trim().length > 0),
  }),
  z.strictObject({ kind: z.literal("ink"), strokes: strokes.min(1) }),
]);
const draft = z
  .strictObject({
    prediction: prediction.nullable(),
    paid: z.boolean(),
    page: strokes,
    ledger: strokes,
  })
  .refine((state) => !state.paid || state.prediction !== null);

export async function open() {
  const db = await openWorkspace(indexedDB);
  let saved = await db.read(name);
  return {
    initial: saved ? draft.parse(JSON.parse(saved.content)) : null,
    async save(state) {
      saved = await db.save({
        name,
        base: saved?.revision ?? 0,
        content: JSON.stringify(draft.parse(state)),
      });
    },
  };
}
