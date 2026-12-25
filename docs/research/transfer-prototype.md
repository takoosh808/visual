# Two-account replay experiment

Developer notes with spoilers. See [financial assumptions](fintech.md) and [replay alternatives](simulation.md).

Can a learner return to any step and try another path without modifying the original experiment? The prototype replays an ordered list of attempts from opening balances. Supply a prefix to rewind, then append a different attempt to branch. Each call parses a fresh copy. This is in-memory reconstruction, with no durable storage or classroom interface.

## Reproduction

Run `node tools.mjs build`, then run the following in a Node ES module from the repository root.

```js
import { replay } from "./modules/transfer/dist/public.js";
const opening = { A: 2500, B: 0 };
const attempts = [{ id: 1, from: "A", cents: 1000 }];
console.log(replay({ opening, attempts }));
```

Run `node tools.mjs exec vitest run modules/transfer/tests/public.test.ts` for examples and 500 generated sequences with seed 42. Each generated prefix is compared with a separate signed net-flow calculation. Generated cases start from the same balances and vary direction and amount.

## Limits and proof scope

The prototype accepts two nonnegative whole-cent balances with a safe integer sum. A transfer has a positive integer amount and a unique positive integer ID. The other account is implicit. Duplicate IDs reject the entire input. These are experimental input conventions. A networked retry policy remains open.

For sender balance s, recipient balance r and accepted amount t, 0 < t ≤ s. The next balances s − t and r + t are nonnegative, sum to s + r and individually stay within the safe total. A refusal changes neither balance. Induction over attempts preserves these properties. This argument assumes the stated model and does not formally verify its implementation.

The completed records and declined IDs are derived outputs. Keep the ordered input to reproduce refusal positions. A replay assumes unchanged rules. Shared persistence, atomic groups of transfers, arbitrary currencies and concurrent writes remain untested.
