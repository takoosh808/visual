import { reconcile, replay } from "../../../../modules/transfer/src/public.ts";
import { exercise } from "./exercise.mjs";
import { openRepair } from "./storage.mjs";
import { money, parseCents } from "../money.mjs";

const { accounts, history, copy } = exercise;
const keys = ["A", "B"];

function feedback({ A, B }) {
  return reconcile(history, { A, B }).matches
    ? "The copy matches the records."
    : "The copy still differs from the records.";
}

function setupRepair() {
  const field = (id) => document.getElementById("repair-" + id);
  const dialog = document.getElementById("repair");
  const form = field("form");
  const status = field("status");
  const reflection = field("reflection");
  let session;
  let busy = false;

  field("title").textContent = exercise.title;
  field("task").textContent = exercise.task;
  field("prompt").textContent = exercise.reflection;
  for (const key of keys) {
    field("opening-" + key).textContent =
      accounts[key] + " " + money(history.opening[key]);
    field("label-" + key).textContent = accounts[key] + " ($)";
  }
  const declined = new Set(replay(history).declined);
  for (const row of history.attempts) {
    const line = document.createElement("li");
    const to = row.from === "A" ? "B" : "A";
    line.textContent =
      accounts[row.from] +
      " \u2192 " +
      accounts[to] +
      " \u00b7 " +
      money(row.cents) +
      (declined.has(row.id) ? " \u00b7 Declined" : " \u00b7 Paid");
    field("ledger").append(line);
  }

  function lock(value) {
    busy = form.inert = field("close").disabled = value;
  }
  dialog.oncancel = (event) => {
    if (busy) event.preventDefault();
  };
  field("close").onclick = () => dialog.close();
  async function show(label) {
    field("close").textContent =
      typeof label === "string" ? label : "Back to problems";
    dialog.showModal();
    if (session) return;
    lock(true);
    status.textContent = "Opening...";
    try {
      session = await openRepair();
      const saved = session.initial;
      for (const key of keys)
        field(key).value = ((saved ?? copy)[key] / 100).toFixed(2);
      reflection.value = saved?.reflection ?? "";
      status.textContent = saved
        ? "Resumed locally. " + feedback(saved)
        : "Ready";
      form.hidden = false;
    } catch {
      status.textContent =
        "Not saved. Could not open the worksheet. Close it and try again.";
    } finally {
      lock(false);
    }
  }
  form.oninput = (event) => {
    event.target.setCustomValidity("");
    field("unsaved").hidden = false;
    if (!field("check").disabled) status.textContent = "";
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (busy || field("check").disabled) return;
    const submission = { reflection: reflection.value };
    for (const key of keys) {
      const input = field(key);
      const cents = parseCents(input.value);
      if (cents === null) {
        input.setCustomValidity(
          "Enter zero or more dollars with up to two decimal places.",
        );
        input.reportValidity();
        return;
      }
      submission[key] = cents;
    }
    if (!reflection.value.trim()) {
      reflection.setCustomValidity("Write your explanation first.");
      reflection.reportValidity();
      return;
    }
    lock(true);
    status.textContent = "Saving...";
    try {
      await session.save(submission);
      field("unsaved").hidden = true;
      status.textContent = "Saved locally. " + feedback(submission);
    } catch {
      field("check").disabled = true;
      status.textContent =
        "Not saved. Copy your changes before reloading to check the latest version.";
    } finally {
      lock(false);
      status.focus();
    }
  };
  return show;
}

let open;
export function showRepair(label) {
  open ??= setupRepair();
  return open(label);
}
