# Chapter one work register

The first four tasks have separate writers. Use each branch's pull request for live status, discussions and verification results. These are initial assignments, not permanent file locks.

| Task | Peer | Branch | Scope |
| --- | --- | --- | --- |
| F1 | Frontend | team/frontend | Keyboard and tap experiment in docs/experiments/accessible-transfer.mjs |
| S1 | Simulation | team/simulation | Nested branch tests in modules/transfer/tests/timeline.test.ts |
| I1 | Infrastructure | infrastructure/team-workflow | Peer workflow in AGENTS.md and this decision register |
| L1 | Learning | team/learning | Beginner rubric in docs/curriculum/assessment.md |

## Python execution decision

The owner selected a separate execution environment for editable Python. Prototype a dedicated runner origin with no classroom credentials. Keep the reference financial model, personal notes, workspace and checkpoints outside the runner. Pass only selected inputs. Validate the sender, message shape and results before use. Require independent isolation, resource limit and recovery tests before making arbitrary code execution available. See [the worker experiment](https://github.com/takoosh808/visual/pull/8) for the distinction between a responsive UI and isolation. No deployment or paid services are authorized by this decision.
