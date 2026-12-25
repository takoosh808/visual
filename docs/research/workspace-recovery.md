# Can a student reopen an experiment and keep exploring?

## Finding 1 · Preserve the inputs

Two histories from the [transfer prototype at 0461316](https://github.com/takoosh808/visual/tree/0461316/modules/transfer) produced identical comparison rows. Changing the same earlier action then yielded different outcomes. A file containing only those rows cannot restore both experiments correctly.

**Recommendation for a prototype.** Persist the ordered inputs, including declined attempts, original opening state, branch ancestry, immutable fork revision and checkpoint references. Keep separate file-format and simulation-rule versions. Reconstruct derived balances and test the restored workspace by editing it. A screenshot or matching final balance alone misses this failure.

### Reproduction with lesson spoilers

In a checkout of 0461316 after installing the locked dependencies and running `node tools.mjs build`, run this module from the root with `node --input-type=module` on stdin. The executed probe printed `25 100`.

```js
import assert from "node:assert/strict";
import { startSession } from "./modules/transfer/dist/public.js";
function run(cents) {
  return startSession({
    opening: { A: 200, B: 0 },
    attempts: [
      { id: 1, from: "A", cents: 150 },
      { id: 2, from: "A", cents },
    ],
  });
}
const x = run(75),
  y = run(125);
assert.deepEqual(x.compare(), y.compare());
const edit = { id: 1, from: "A", cents: 100 };
const a = x.experiment(2).replace(0, edit);
const b = y.experiment(2).replace(0, edit);
assert.notDeepEqual(a, b);
console.log(a.balances.A, b.balances.A);
```

## Finding 2 · Wait for the transaction

On Windows with Edge 159.0.4402.78, the first session committed revision 1. The second write request succeeded, then the test explicitly aborted its transaction. The previous record survived both the abort and a restart using the same temporary profile and loopback origin.

```text
ABORT {"revision":1,"attempts":[150,75]}
REOPEN {"revision":1,"attempts":[150,75]}
```

Use the [IndexedDB transaction completion event](https://www.w3.org/TR/IndexedDB-3/#transaction-lifecycle) for save confirmation. This one-record test exercises browser behavior only. It does not cover power loss, concurrent tabs, quota exhaustion, checkpoint integrity or other engines. See [browser storage](browser-storage.md) for comparison and proposed tests.

### Browser reproduction

Run the linked [Node harness](../experiments/edge-rollback.mjs) on Windows with Edge at the indicated path. The server binds to loopback on a random port and keeps page loading pending until the transaction reports its result. Earlier attempts to dump the page immediately observed only the initial pending state. The harness uses a fresh temporary profile.

## Proposed portability checks

- Import into a separate workspace. Validate the file version, supported rules, input types, unique references, size limits and acyclic ancestry before writing anything. Reject unresolved or malformed files without changing the existing workspace.
- Restore sibling branches and a checkpoint after the parent has been edited. Compare the original and restored responses to another edit, including a previously declined attempt.
- Test a file in a fresh browser profile with no site data. Inspect the file for accidental inclusion of unrelated notebooks or personal information.

These tests remain open. A key product decision is whether the default shareable file should include personal notes.
