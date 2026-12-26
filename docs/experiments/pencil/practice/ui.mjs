import {
  replay,
  startSession,
} from "../../../../modules/transfer/src/public.ts";
import { challenge } from "./challenge.mjs";
import { openPractice } from "./storage.mjs";

import { money, parseCents } from "../money.mjs";
import { showRepair } from "../repair/ui.mjs";

const { opening, accounts, target } = challenge;
const other = (key) => (key === "A" ? "B" : "A");
const direction = (key) => accounts[key] + " → " + accounts[other(key)];

function feedback({ completed, balances }) {
  if (
    completed.length === 1 &&
    completed[0].from === target.from &&
    completed[0].cents === target.cents
  )
    return "Your record shows one payment matching the bill. Compare both balances with your prediction.";
  const expected = replay({
    opening,
    attempts: [{ id: 1, ...target }],
  }).balances;
  if (balances.A === expected.A && balances.B === expected.B)
    return "The balances match, but the records show more than one payment. Can you settle it in one?";
  return "The records don’t match the bill yet. Review the latest round and try again.";
}

function setup() {
  const byId = (id) => document.getElementById(id);
  const field = (id) => byId("practice-" + id);
  const dialog = byId("practice");
  const plan = field("plan"),
    work = field("work"),
    review = field("review");
  const prediction = field("prediction"),
    reflection = field("reflection");
  const from = field("from"),
    amount = field("amount"),
    ledger = field("ledger");
  const status = field("status");
  const invitation = byId("repair-invite");
  const repair = byId("repair-start");
  repair.onclick = () => showRepair("Back to practice");
  let session,
    state,
    busy = false;
  field("title").textContent = challenge.title;
  field("task").textContent = challenge.task;
  byId("prediction-label").textContent = challenge.prediction;
  byId("reflection-label").textContent = challenge.reflection;
  for (const key of ["A", "B"]) {
    byId("inspect-name-" + key).textContent = accounts[key];
    byId("name-" + key).textContent = accounts[key];
    byId("balance-" + key).textContent = money(opening[key]);
    from.querySelector('option[value="' + key + '"]').textContent =
      direction(key);
  }
  for (const input of [prediction, reflection, amount])
    input.oninput = () => input.setCustomValidity("");
  function showDraft() {
    field("unsaved").hidden = reflection.value === state.reflection;
  }
  reflection.addEventListener("input", showDraft);
  field("back").onclick = () => dialog.close();
  dialog.oncancel = (event) => {
    if (busy) event.preventDefault();
  };

  function inspect(attempts, step, title, summary) {
    const timeline = startSession({ opening, attempts });
    const before = timeline.inspectStep(step).balances;
    const after = timeline.inspectStep(step + 1).balances;
    byId("inspect-title").textContent = title;
    byId("inspect-summary").textContent = summary;
    for (const key of ["A", "B"]) {
      byId("inspect-before-" + key).textContent = money(before[key]);
      byId("inspect-after-" + key).textContent = money(after[key]);
    }
    field("inspect").showModal();
  }

  function render() {
    plan.hidden = !!state.prediction;
    work.hidden = !plan.hidden;
    field("note").textContent = state.prediction;
    showDraft();
    ledger.replaceChildren();
    for (const [index, attempts] of state.rounds.entries()) {
      const result = replay({ opening, attempts });
      const declined = new Set(result.declined);
      for (const [step, row] of attempts.entries()) {
        const line = document.createElement("li");
        const button = document.createElement("button");
        const title = "Round " + (index + 1) + " \u00b7 Attempt " + (step + 1);
        const summary =
          direction(row.from) +
          " · " +
          money(row.cents) +
          (declined.has(row.id)
            ? " · Declined (insufficient funds)"
            : " · Paid");
        button.type = "button";
        button.textContent = title + " \u00b7 " + summary;
        button.setAttribute("aria-haspopup", "dialog");
        button.onclick = () => inspect(attempts, step, title, summary);
        line.append(button);
        ledger.append(line);
      }
      if (attempts === state.rounds.at(-1)) {
        for (const key of ["A", "B"])
          byId("balance-" + key).textContent = money(result.balances[key]);
        field("again").hidden = review.hidden = !attempts.length;
      }
    }
    invitation.hidden =
      repair.hidden =
      ledger.hidden =
        !ledger.childElementCount;
    ledger.scrollTop = ledger.scrollHeight;
  }

  function lock(value) {
    invitation.inert = value;
    busy = plan.inert = work.inert = field("back").disabled = value;
  }
  async function save(next, message, focus) {
    if (busy) return;
    lock(true);
    status.textContent = "Saving…";
    try {
      await session.save(next);
    } catch {
      lock(false);
      for (const button of dialog.querySelectorAll(
        "form button,#practice-again",
      ))
        button.disabled = true;
      status.textContent =
        "Not saved. Keep a copy of your work and reload to check the latest version.";
      status.focus();
      return;
    }
    state = next;
    render();
    lock(false);
    status.textContent =
      "Saved locally. " +
      message +
      (field("unsaved").hidden ? "" : " Explanation not saved yet.");
    focus.focus();
  }
  function validate(input, message) {
    if (!input.value.trim()) input.setCustomValidity(message);
    return input.reportValidity();
  }
  plan.onsubmit = (event) => {
    event.preventDefault();
    if (validate(prediction, "Write a prediction first."))
      void save(
        { ...state, prediction: prediction.value },
        "Prediction kept.",
        from,
      );
  };
  field("transfer").onsubmit = (event) => {
    event.preventDefault();
    const cents = parseCents(amount.value);
    if (cents === null || cents <= 0) {
      amount.setCustomValidity(
        "Enter a positive dollar amount with up to two decimal places.",
      );
      amount.reportValidity();
      return;
    }
    const current = state.rounds.at(-1);
    const id = current.length + 1;
    const attempts = [...current, { id, from: from.value, cents }];
    const result = replay({ opening, attempts });
    const message = [
      result.declined.includes(id) ? "Declined. Insufficient funds." : "Paid.",
      ...["A", "B"].map(
        (key) => accounts[key] + " " + money(result.balances[key]) + ".",
      ),
    ].join(" ");
    void save(
      { ...state, rounds: state.rounds.with(-1, attempts) },
      message,
      status,
    );
  };
  field("again").onclick = () => {
    void save(
      { ...state, rounds: [...state.rounds, []] },
      "New round. Both accounts are back at their opening balances.",
      from,
    );
  };
  review.onsubmit = (event) => {
    event.preventDefault();
    if (validate(reflection, "Write your explanation first."))
      void save(
        { ...state, reflection: reflection.value },
        feedback(replay({ opening, attempts: state.rounds.at(-1) })),
        status,
      );
  };
  return async (label) => {
    field("back").textContent =
      typeof label === "string" ? label : "\u2190 Back to lunch";
    dialog.showModal();
    if (session) return;
    status.textContent = "Opening…";
    lock(true);
    try {
      session = await openPractice();
      state = session.initial ?? {
        prediction: "",
        rounds: [[]],
        reflection: "",
      };
      prediction.value = state.prediction;
      reflection.value = state.reflection;
      render();
      lock(false);
      status.textContent = session.initial ? "Resumed locally" : "Ready";
    } catch {
      session = null;
      plan.hidden = work.hidden = true;
      busy = field("back").disabled = false;
      status.textContent = "Not saved. Close and reopen practice to try again.";
      field("back").focus();
    }
  };
}
let open;
export function showPractice(label) {
  open ??= setup();
  return open(label);
}
