# Confirmed sandbox decisions

Approved in interview round six on 2026-12-24. These are product choices. Research results and prototype assumptions live separately in [research](../research/).

## How students learn

1. Teach the controls explicitly. Present a problem, allow experimentation, then give targeted instruction.
2. Offer graduated help from a question through a related example and partial walkthrough. Reveal a complete solution on request.
3. Ask for predictions at conceptual milestones. Leave free exploration uninterrupted.
4. Assess practical performance, explanation and delayed retention. Investigate immediate, two-day and one-week checks before setting release thresholds.
5. Distinguish completion from mastery. Recommend the next lesson while allowing exploration ahead.
6. Test transfer of knowledge with unfamiliar records, documents, diagrams or code outside the classroom.

## How the sandbox works

7. Drive interactions with a deterministic financial model. Reveal complexity progressively.
8. Combine examples, generated tests, mathematical invariants and selective proofs.
9. Keep the validated model available alongside isolated, reversible experiments.
10. Prototype Python first and SQL second. Python remains optional and subject to browser validation.
11. Progress from reading and editing examples to building independent programs in isolation.
12. Gradually support editing equivalent representations of the same operation. Verify which edits preserve meaning before committing to round trips.
13. Draw the whole classroom by hand, including the controls. Animate a pencil drawing each element as it loads. Let students inspect deeper layers.
14. Support tactile manipulation, click or tap alternatives and keyboard operation.
15. Show consequences through objects and accessible contextual feedback. Use sound only where appropriate.

## Development order

16. Build the minimal financial simulation first.
17. Investigate financial modeling, mathematical foundations, replay, component composition, browser Python, learning interactions, financial languages and tutoring in that priority order.
18. Organize the product around independently functioning concepts. Each should expose its purpose, relationships, mathematics, behavior, inputs, outputs, correctness properties and visual representation. Connect explanations and challenges to those concepts.

The final PRD follows research and validation. No framework, production persistence strategy or assessment cutoff is selected here.

## Historical corrections

Option C confirmed. In realistic mode students correct mistakes by appending new transactions, preserving the original history. In experimental mode students can rewind and edit an isolated copy, then inspect how subsequent outcomes change. The original remains available for comparison.

## Branching timeline

Option C confirmed. Students can start several experiments at the same step and compare their outcomes side by side. Each branch retains its starting point even when a student later edits the parent experiment.

## Sandbox persistence

Option D confirmed. Automatically save the workspace locally, support named experiments and restorable checkpoints, and allow students to export and import experiment files without an account.

## Delivery and review

Settle major decisions together up front. Delegate implementation, verification and pull request creation to the assistant. The owner reviews pull requests later and retains approval authority.

## Implementation standards

Consult the relevant project documentation and official API references before implementing functions. Organize website code by functional unit, with one folder per unit inside the established repository structure. Keep business rules with their owning module and use its public contracts. Preserve strict typing, schema validation, architecture checks and the classroom learning goals. Resolve underlying causes and verify behavior without weakening safeguards.

## Portable experiments

Students choose what to share. Omit personal notebook entries by default. Include only explicitly selected notes when sharing an experiment, and keep unrelated workspace data private.
