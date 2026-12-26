import { replay } from "../../../modules/transfer/src/public.ts";
import { openWorkspace } from "workspace";

const choose = document.querySelector("#choose");
const confirm = document.querySelector("#confirm");
const review = confirm.parentElement;
const status = document.querySelector('[role="status"]');
const name = "Practice";
const opening = { A: 600, B: 100 };
const dollars = (cents) => "$" + (cents / 100).toFixed(2);

function render(attempts, message) {
  const { balances, declined } = replay({ opening, attempts });
  document.querySelector("#balances").textContent =
    `A  ${dollars(balances.A)} · B  ${dollars(balances.B)}`;
  document.querySelector("ol").replaceChildren(
    ...attempts.map(({ id, from, cents }) => {
      const item = document.createElement("li");
      item.textContent = `From ${from} · ${dollars(cents)} · ${declined.includes(id) ? "Declined" : "Completed"}`;
      return item;
    }),
  );
  status.textContent = message;
  choose.disabled = false;
}

try {
  const db = await openWorkspace(indexedDB);
  let saved = await db.read(name);
  let attempts = saved ? JSON.parse(saved.content) : [];
  render(attempts, saved ? "Reopened saved practice" : "Ready");

  choose.onclick = () => {
    choose.disabled = true;
    review.hidden = false;
    status.textContent = "Review the transfer before saving";
    confirm.focus();
  };
  document.querySelector("#cancel").onclick = () => {
    review.hidden = true;
    choose.disabled = false;
    choose.focus();
    status.textContent = "Cancelled";
  };
  document.onkeydown = (event) => {
    if (event.key === "Enter" && event.repeat) event.preventDefault();
  };
  confirm.onclick = async () => {
    review.hidden = true;
    status.textContent = "Saving…";
    const next = [
      ...attempts,
      { id: attempts.length + 1, from: "A", cents: 300 },
    ];
    try {
      replay({ opening, attempts: next });
      saved = await db.save({
        name,
        base: saved?.revision ?? 0,
        content: JSON.stringify(next),
      });
      attempts = next;
      render(attempts, "Saved locally");
      choose.focus();
    } catch {
      status.textContent = "Could not save. Reload to see the latest practice.";
    }
  };
} catch {
  status.textContent = "Could not open practice. Saved data left unchanged.";
}
