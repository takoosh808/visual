# Internal transfers at one institution

## How real systems work

- TigerBeetle records a transfer between two accounts. Once created, the record cannot be edited. [TigerBeetle transfer reference](https://docs.tigerbeetle.com/reference/transfer/)
- A bank may cover a payment even when the account lacks enough money. This is called an overdraft. [CFPB guide to overdrafts](https://www.consumerfinance.gov/ask-cfpb/what-is-an-overdraft-en-1035/)
- Stripe provides a transaction history so users can check their balance against the activity behind it. [Stripe balance report](https://docs.stripe.com/reports/balance)

## Rules for the simulation

Each account has an ID and a balance in simulated US cents. The entire balance is available to spend. Transfers stay within one institution and have no fees or waiting period.

Suppose A starts with $30 and B with $5. A sends B $12. Record the transfer ID, sender, recipient and amount of 1,200 cents. Both balances change together. A now has $18 and B has $17.

If A then tries to send $19, decline the request. Neither balance changes and no completed transfer enters the history. A can still send exactly $18.

## Check the balances

For each account, start with its opening balance, add completed transfers received and subtract completed transfers sent. Compare the result with the displayed balance.

After the $12 transfer, the two accounts should still total $35. Why check each account too? A display of $17 for A and $18 for B would pass the total check even though both balances are wrong.

## Experiment 001 · Developer notes with assessment spoilers

Can a conserved total establish correct allocation? For opening balances a and b and a valid payment t, inject a one-cent underpayment while leaving the requested amount unchanged. The two errors cancel in the sum for every valid t. Comparing each account to the original request detects this particular error.

Replay with JavaScript in a console. Amounts are cents. The enumeration uses no randomness.

```js
let cases = 0, missedByTotal = 0, missedByAccounts = 0;
for (let a = 0; a <= 20; a++) {
  for (let b = 0; b <= 20; b++) {
    for (let t = 1; t <= a; t++) {
      const x = a - t + 1, y = b + t - 1;
      cases++;
      if (x + y === a + b) missedByTotal++;
      if (x === a - t && y === b + t) missedByAccounts++;
    }
  }
}
console.log({ cases, missedByTotal, missedByAccounts });
```

Observed 4,410 cases, 4,410 missed by the total and zero missed by the account comparison. This is a constructed counterexample. It estimates no real-world error rate and assumes the original request is trustworthy. Test corrupted records, duplicates and interrupted operations separately.
