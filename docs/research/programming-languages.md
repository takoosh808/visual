# Can students switch to Python without losing an experiment?

Python is the first candidate for optional coding. No runtime has been selected.

- [Pyodide's interruption guide](https://pyodide.org/en/stable/usage/keyboard-interrupts.html) describes sharing an interrupt buffer with a worker via SharedArrayBuffer. Verify availability in the deployed browser context. A working stop button alone cannot establish isolation.
- [Python's decimal documentation](https://docs.python.org/3/library/decimal.html) demonstrates how binary floating-point arithmetic can leave a residue in an equality check. Use whole cents for the chapter's reference cases. Compare decimal amounts parsed from text when testing the Python interface.

## Proposed browser experiment

Start with an identical saved workspace for each run. Compare a classroom action with Python acting on a disposable copy. Check the result, records and restored state after switching back. Include an exact balance, a cents amount, a refusal and an interrupted run.

Measure cold and warm startup separately, time to stop, responsiveness and recovery. Compare cooperative interruption with discarding the worker and reloading the last valid state. Check whether learner code can access unrelated saved data or the network before exposing execution. Keep notebook content out of the runtime.

Reject any prototype that silently changes amounts, loses prior work or commits an interrupted operation. Performance targets, isolation design and browser coverage are open. No browser tests have run.
