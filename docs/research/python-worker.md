# Can the classroom run Python without installation?

## What ran

On Windows with Edge 159.0.4402.78, three fresh browser profiles each started Pyodide 314.0.8 in a module worker on a loopback origin. Each worker summed three integer cent amounts. The page then requested a longer calculation, terminated the worker after its start message, launched a replacement and repeated the first calculation. All six answers were 200.

| Profile | First ready (ms) | Replacement ready (ms) | First calculation (ms) | Replacement calculation (ms) |
| --- | ---: | ---: | ---: | ---: |
| 1 | 4702.2 | 3505.5 | 1.6 | 1.9 |
| 2 | 4285.9 | 3749.1 | 1.7 | 2.0 |
| 3 | 4147.9 | 3417.8 | 1.6 | 1.8 |

The ready interval begins before worker construction and ends when the page receives its ready message. Calculation time surrounds runPython inside the worker. Files came from local memory over loopback. Real downloads, mobile hardware, offline use and other browsers remain unmeasured. The start message precedes the long calculation. This measures replacement readiness, not how quickly termination interrupts an executing instruction.

For the first prototype, let the student continue using classroom objects while Python loads on demand. Show progress and keep the last accepted financial state outside the worker. Test this choice against preloading on slower connections before choosing a loading policy.

## Why the deployment choice matters

Every worker reported IndexedDB as an object and fetch as a function. No learner records were read and no network access was attempted by the exercise. [Pyodide's API reference](https://pyodide.org/en/stable/usage/api/js-api.html) says the Python js module defaults to globalThis. [Workers](https://html.spec.whatwg.org/multipage/workers.html) separate computation from the page. [Storage keys](https://storage.spec.whatwg.org/) explain why a same-origin worker can share the classroom's storage. These measurements do not establish safe execution of arbitrary programs.

Two routes merit a product decision.

1. For editable Python, prototype a runner on a separate origin with no classroom credentials. Keep the notebook and workspace in the classroom. Pass only selected exercise inputs through [validated messages with explicit origins](https://html.spec.whatwg.org/multipage/web-messaging.html). Restrict loading and network destinations with [CSP](https://www.w3.org/TR/CSP3/). Validate results as data and recompute financial effects through the simulation before committing. Test isolation, resource limits and recovery before exposing it. Origin separation alone cannot guarantee these properties.
2. For a single-origin first release, run only reviewed examples and expose typed numeric inputs. Display their Python source. This restricts what students can practice and defers free editing.

Neither route has been approved or deployed.

## Reproduce

Use a temporary directory outside this repository. Run `node tools.mjs --dir <temp> add pyodide@314.0.8 --ignore-scripts --save-exact`, then `node docs/experiments/python-worker.mjs <temp>/node_modules/pyodide` three times from the repository root. The [harness](../experiments/python-worker.mjs) uses a fresh temporary profile per invocation and the default Windows Edge installation path. Profiles remain in temporary storage. No runtime dependency is added to the app.
