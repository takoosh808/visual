import { replay } from "../../../modules/transfer/src/public.ts";
import { open } from "./storage.mjs";

window.chapter = {
  open,
  replay(paid) {
    return replay({
      opening: { A: 2500, B: 0 },
      attempts: paid ? [{ id: 1, from: "A", cents: 1000 }] : [],
    }).balances;
  },
};
