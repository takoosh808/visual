# Reconstructing two account balances

## What a transfer records

[TigerBeetle’s transfer reference](https://docs.tigerbeetle.com/reference/transfer/) describes one immutable record covering both accounts. A correction adds another transfer, preserving the original entry.

[TigerBeetle’s linked events guide](https://docs.tigerbeetle.com/coding/linked-events/) explains how several transfers can succeed or fail together. Each sees the effects of earlier transfers in the chain. If one fails, the entire chain rolls back. Separate chains in one request can succeed independently. TigerBeetle does not retain the link after execution, so transfer order alone cannot establish which entries belonged to a chain.

## Full replay and snapshots

[Microsoft’s event sourcing guide](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing) describes two ways to reconstruct state from an ordered history. Full replay processes every event. A snapshot saves state at a known position, so replay can start with the next event. This saves processing time at the cost of extra storage. The history remains available to rebuild or check a snapshot.

In the [two-account example](fintech.md), A starts with $30 and B with $5. A sends B $12. Suppose B then sends A $2.

- Full replay applies both transfers to the opening balances. A ends with $20 and B with $15.
- A snapshot after the first transfer holds $18 and $17. Applying only the $2 return gives the same result. Counting the $12 again would leave $8 and $27, which still total $35.

## What the example can establish

Comparing each balance catches the replay error that a total check misses. The [simulation](fintech.md) keeps money inside two accounts with no fees or waiting period. Its fixed total depends on those limits. Completed transfers alone cannot reconstruct declined attempts or demonstrate how a system handles a failure midway through a linked operation.
