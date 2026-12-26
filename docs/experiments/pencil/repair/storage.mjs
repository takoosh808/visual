import { openWorkspace } from "workspace";
import { z } from "zod";

const name = "pencil-repair-v1";
const amount = z.int().nonnegative();
const submission = z
  .strictObject({
    A: amount,
    B: amount,
    reflection: z
      .string()
      .max(500)
      .refine((text) => text.trim().length > 0),
  })
  .refine(({ A, B }) => Number.isSafeInteger(A + B));

export async function openRepair() {
  const db = await openWorkspace(indexedDB);
  let saved = await db.read(name);
  return {
    initial: saved ? submission.parse(JSON.parse(saved.content)) : null,
    async save(state) {
      const content = JSON.stringify(submission.parse(state));
      saved = await db.save({ name, base: saved?.revision ?? 0, content });
    },
  };
}
