# Does an experiment survive sharing?

A prototype in modules/transfer adds two distinct export operations. The default share includes only the chosen branch's current input sequence and opening state. This includes declined attempts and inherited actions still in the sequence. It omits parent links, the original fork snapshot, siblings and all notes. Calling shareTimeline explicitly includes every branch and its original fork inputs, which may reveal earlier work. A future confirmation screen should explain this difference.

Only strings explicitly passed in selectedNotes travel with either export. Import returns those notes separately. Sharing again omits them unless chosen again. The experiment uses synthetic text. It does not implement a notebook picker.

## Verification

Run `node tools.mjs exec vitest run modules/transfer/tests/portable.test.ts`. Four tests cover edits after reloading, privacy boundaries, nested forks with changed parents and rejected inputs. Import constructs a separate session. It rejects unrecognized rule and file versions, forward parent links, invalid attempt amounts and unknown fields through [Zod schemas](https://zod.dev/api).

The experimental limit of one million UTF-16 code units bounds parser input for these small fixtures. It is neither a measured product threshold nor a byte limit. The eventual browser adapter should check file size before reading, test pathological inputs and keep an existing workspace intact on failure. JSON represents data only. Verification of the original author's claims, migration between rules and persistent checkpoints remain outside this trial.
