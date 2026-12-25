import { openWorkspace } from "workspace";
import { z } from "zod";

const draft = z.strictObject({
  prediction: z
    .string()
    .max(500)
    .refine((value) => value.trim().length > 0),
  directions: z.array(z.enum(["A", "B"])),
});

export async function openChapter({ opening, cents }) {
  const name = `chapter-play-v1-${opening.A}-${opening.B}-${cents}`;
  const db = await openWorkspace(indexedDB);
  let saved = await db.read(name);
  return {
    initial: saved ? draft.parse(JSON.parse(saved.content)) : null,
    async save(prediction, directions) {
      saved = await db.save({
        name,
        base: saved?.revision ?? 0,
        content: JSON.stringify(draft.parse({ prediction, directions })),
      });
    },
  };
}
