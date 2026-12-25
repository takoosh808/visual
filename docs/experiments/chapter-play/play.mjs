import { replay } from "../../../modules/transfer/src/public.ts";

const { opening, cents } = PRACTICE;
const dollars = (value) => "$" + (value / 100).toFixed(2);
const balances = (pair) => `A: ${dollars(pair.A)} · B: ${dollars(pair.B)}`;
const get = (selector) => document.querySelector(selector);
const prediction = get("textarea");
const choices = get("#choices");
const review = get("#review");
const status = get("output");
const attempts = [];
let current = opening;
let selected;

get("#task").textContent =
  `You owe a friend ${dollars(cents)}. Choose which account is yours.`;
get("#opening").textContent = "Starting balances · " + balances(opening);
prediction.oninput = () => prediction.setCustomValidity("");
get("form").onsubmit = (event) => {
  event.preventDefault();
  if (!prediction.value.trim()) {
    prediction.setCustomValidity("Write a prediction first.");
    prediction.reportValidity();
    return;
  }
  prediction.readOnly = true;
  get("form button").hidden = true;
  get("section").hidden = false;
  choices.firstElementChild.focus();
};

for (const [from, to] of [
  ["A", "B"],
  ["B", "A"],
]) {
  const button = document.createElement("button");
  button.textContent = `Send ${dollars(cents)} from ${from} to ${to}`;
  button.onclick = () => {
    selected = { button, from };
    choices.hidden = true;
    review.hidden = false;
    get("#question").textContent = button.textContent + "?";
    get("#send").focus();
  };
  choices.append(button, " ");
}

function finish(message) {
  review.hidden = true;
  choices.hidden = false;
  selected.button.focus();
  selected = undefined;
  status.textContent = message + " · " + balances(current);
}
get("#cancel").onclick = () => finish("Cancelled");
document.onkeydown = (event) => {
  if (
    event.repeat &&
    event.key === "Enter" &&
    event.target instanceof HTMLButtonElement
  )
    event.preventDefault();
  if (selected && event.key === "Escape") finish("Cancelled");
};

get("#send").onclick = () => {
  const id = attempts.length + 1;
  attempts.push({ id, from: selected.from, cents });
  const result = replay({ opening, attempts });
  const outcome = result.declined.includes(id) ? "Refused" : "Completed";
  const row = document.createElement("li");
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `Attempt ${id} · ${selected.button.textContent} · ${outcome}`;
  const change = document.createElement("p");
  change.textContent = `Before · ${balances(current)}. After · ${balances(result.balances)}.`;
  details.append(summary, change);
  row.append(details);
  get("ol").append(row);
  current = result.balances;
  finish(summary.textContent);
};
