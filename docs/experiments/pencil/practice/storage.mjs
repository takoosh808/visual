import { openWorkspace } from "workspace";
import { z } from "zod";
import { replay } from "../../../../modules/transfer/src/public.ts";
import { challenge } from "./challenge.mjs";

const name = "pencil-posters-v1";
const note = z.string().max(500);
const draft = z.strictObject({
  prediction: note,
  rounds: z.array(z.array(z.unknown())).min(1),
  reflection: note,
});

function validate(input) {
  const state = draft.parse(input);
  for (const attempts of state.rounds) {
    if (attempts.length && !state.prediction.trim())
      throw new Error("Missing prediction");
    replay({ opening: challenge.opening, attempts });
  }
  return state;
}

export async function openPractice() {
  const db = await openWorkspace(indexedDB);
  let saved = await db.read(name);
  let pending = Promise.resolve();
  return {
    initial: saved ? validate(JSON.parse(saved.content)) : null,
    async save(state) {
      const content = JSON.stringify(validate(state));
      const write = pending.then(async () => {
        saved = await db.save({ name, base: saved?.revision ?? 0, content });
      });
      // Report this failure to its caller while letting a later retry run.
      pending = write.catch(() => {});
      return write;
    },
  };
}
