import { openChapter } from "./storage.mjs";
import { replay } from "../../../modules/transfer/src/public.ts";

const { opening, cents } = PRACTICE;
const dollars = (value) => "$" + (value / 100).toFixed(2);
const balances = (pair) => `A: ${dollars(pair.A)} · B: ${dollars(pair.B)}`;
const get = (selector) => document.querySelector(selector);
const prediction = get("textarea");
const choices = get("#choices");
const review = get("#review");
const status = get("output");
let chapter;
const notice = get("#save");
async function save(directions) {
  notice.textContent = "Saving…";
  try {
    await chapter.save(prediction.value, directions);
    notice.textContent = "Saved locally";
    return true;
  } catch {
    notice.textContent =
      "Not saved. Copy any unsaved text, then reload to check the latest work.";
    return false;
  }
}
const directions = [];
let current = opening;
let selected;

get("#task").textContent =
  `You owe a friend ${dollars(cents)}. Choose which account is yours.`;
get("#opening").textContent = "Starting balances · " + balances(opening);
prediction.oninput = () => prediction.setCustomValidity("");
get("form").onsubmit = async (event) => {
  event.preventDefault();
  if (!prediction.value.trim()) {
    prediction.setCustomValidity("Write a prediction first.");
    prediction.reportValidity();
    return;
  }
  if (get("form button").disabled) return;
  prediction.readOnly = true;
  get("form button").disabled = true;
  if (!(await save([]))) return;
  begin();
  choices.firstElementChild.focus();
};
function begin() {
  prediction.readOnly = true;
  get("form button").hidden = true;
  get("section").hidden = false;
}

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
  button.dataset.from = from;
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

get("#send").onclick = async () => {
  review.hidden = true;
  const choice = selected;
  selected = undefined;
  if (!(await save([...directions, choice.from]))) return;
  selected = choice;
  finish(append(choice.from));
};
function append(from) {
  const button = choices.querySelector('[data-from="' + from + '"]');
  const id = directions.length + 1;
  const result = replay({ opening: current, attempts: [{ id, from, cents }] });
  directions.push(from);
  const outcome = result.declined.includes(id) ? "Refused" : "Completed";
  const row = document.createElement("li");
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = `Attempt ${id} · ${button.textContent} · ${outcome}`;
  const change = document.createElement("p");
  change.textContent = `Before · ${balances(current)}. After · ${balances(result.balances)}.`;
  details.append(summary, change);
  row.append(details);
  get("ol").append(row);
  current = result.balances;
  return summary.textContent;
}

async function resume() {
  try {
    chapter = await openChapter(PRACTICE);
    const saved = chapter.initial;
    if (saved) {
      prediction.value = saved.prediction;
      for (const from of saved.directions) append(from);
      begin();
      status.textContent = "Current balances · " + balances(current);
    } else get("form button").disabled = false;
    prediction.disabled = false;
    notice.textContent = saved ? "Resumed locally" : "Ready";
  } catch {
    notice.textContent =
      "Cannot open local practice. Saved data left unchanged.";
  }
}
resume();
