// Throwaway prototype. Run node tools.mjs build, then node --test docs/experiments/accessible-transfer.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { replay } from "../../modules/transfer/dist/public.js";

const opening = { A: 2500, B: 1000 };
const directions = {
  A: "Send 1000 cents from A to B",
  B: "Send 1000 cents from B to A",
};

// Model native buttons. In a browser, handle click once for all input methods.
function selection() {
  let focus = "A";
  let sender = null;
  const attempts = [];

  function activate(button) {
    if (Object.hasOwn(directions, button)) {
      sender = button;
      return;
    }
    if (sender === null) return;
    if (button === "Confirm") {
      attempts.push({ id: attempts.length + 1, from: sender, cents: 1000 });
    }
    focus = sender;
    sender = null;
  }

  function key(value) {
    const order = Object.keys(directions);
    if (sender !== null) order.push("Confirm", "Cancel");
    const index = order.indexOf(focus);
    if (value === "Tab") focus = order[index + 1] ?? null;
    if (value === "Shift+Tab") focus = order[index - 1] ?? null;
    if (focus === null) return;
    if (value === "Enter" || value === " ") activate(focus);
    if (value === "Escape") activate("Cancel");
  }

  function inspect() {
    return {
      focus,
      selected: sender,
      status: sender === null ? "Choose a transfer" : directions[sender],
      outcome: replay({ opening, attempts }),
    };
  }

  return { key, tap: activate, inspect };
}

for (const from of ["A", "B"]) {
  for (const activation of ["Enter", " "]) {
    test(`${activation === " " ? "Space" : activation} and tap select and confirm from ${from}`, () => {
      const keyboard = selection();
      const touch = selection();
      if (from === "B") keyboard.key("Tab");
      keyboard.key(activation);
      touch.tap(from);
      const pending = keyboard.inspect();
      assert.equal(pending.selected, from);
      assert.equal(pending.status, directions[from]);
      assert.equal(touch.inspect().selected, from);
      assert.deepEqual(pending.outcome.balances, opening);
      assert.deepEqual(touch.inspect().outcome, pending.outcome);

      if (from === "A") keyboard.key("Tab");
      keyboard.key("Tab");
      assert.equal(keyboard.inspect().focus, "Confirm");
      keyboard.key(activation);
      touch.tap("Confirm");
      touch.tap("Confirm");
      const result = keyboard.inspect();
      assert.deepEqual(result, touch.inspect());
      assert.equal(result.focus, from);
      assert.equal(result.selected, null);
      assert.deepEqual(result.outcome.completed, [
        { id: 1, from, to: from === "A" ? "B" : "A", cents: 1000 },
      ]);
    });
  }
}

test("change direction and cancel without sending", () => {
  const keyboard = selection();
  const touch = selection();
  for (const button of ["A", "B"]) {
    keyboard.key("Enter");
    touch.tap(button);
    assert.equal(keyboard.inspect().selected, button);
    assert.equal(touch.inspect().selected, button);
    keyboard.key("Tab");
  }
  keyboard.key("Tab");
  assert.equal(keyboard.inspect().focus, "Cancel");
  keyboard.key(" ");
  touch.tap("Cancel");
  assert.deepEqual(keyboard.inspect(), touch.inspect());
  assert.deepEqual(keyboard.inspect(), {
    ...selection().inspect(),
    focus: "B",
  });
});

test("Escape clears selection and Tab can leave in either direction", () => {
  const keyboard = selection();
  keyboard.key("Enter");
  keyboard.key("Tab");
  keyboard.key("Escape");
  assert.deepEqual(keyboard.inspect(), selection().inspect());
  keyboard.key("Shift+Tab");
  assert.equal(keyboard.inspect().focus, null);
  const forward = selection();
  forward.key("Tab");
  forward.key("Tab");
  assert.equal(forward.inspect().focus, null);
});
