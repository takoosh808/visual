# Visual · Product brief

> Can we make learning how a financial system works feel as natural and enjoyable as playing with building blocks, while developing knowledge that transfers to the real world?

Visual is a browser-based classroom where a college student with no fintech background can practice running a financial system. Students start with a familiar problem, predict what will happen, try it, and inspect the consequences. They can take the system apart, put it back together, and eventually switch to real code. The first release teaches one small subject in depth. Visualization supports the work students do themselves.

## The first five minutes

A friend paid for lunch. You have $25 and owe them $10. On the classroom desk you find two account cards, a worksheet and tools for moving and recording money. What do you expect to change? Try it. Inspect the records. Can you convince your friend the payment went through?

This is the proposed opening for [The Journey of $10](curriculum/chapter-01.md). Keep the story optional. Introduce recurring characters, new tools and formal terms as students discover a reason to use them.

## A hand-drawn classroom

A pencil draws the classroom as it loads. Follow the lines of each object with the pencil tip, from the outlines of account cards to the rules on the worksheet. Carry the drawing style through controls, labels and feedback. Use the owner's notebook, loose-leaf paper and classroom references to guide the mockup. Keep amounts, handwriting and focus indicators easy to read.

Let students begin as soon as the controls are ready. If they prefer reduced motion, show the finished drawing immediately. Leave all the evidence they need on the page after the pencil stops. Use the [first-look trial](curriculum/assessment.md#first-look-at-the-drawn-classroom) to check what students can find on their own.

Design for desktop and laptop browsers first, with tablets in mind. Target WCAG 2.2 AA. Provide keyboard access, alternatives to dragging, readable nonvisual accounts of changes, reduced motion and cues independent of color.

## How students work

- **Learn** through a guided problem. Predict, experiment, observe, explain and apply. Test how much guidance novices need.
- **Experiment** in a blank workspace, a prepared scenario or a duplicate. Pause, step, rewind, replay and restore. Keep deliberately flawed experiments separate from the reliable reference model.
- **Challenge** yourself with a new situation without step-by-step help. Keep predictions, attempts, mistakes and explanations in a persistent personal notebook.

Make the first chapter free and unrestricted, in English and USD. Require no installation, sign-in, payment details or real financial data. Use fictional records and local progress by default. Explain storage limits. Collect no identifying learner data by default. Diagnostics are opt-in and research participation requires consent.

## What ships first

Two people at one simulated institution can transfer money, inspect records and resolve a discrepancy. Students can finish without code. Offer a switch to Python for the same experiment if a browser prototype demonstrates safe, responsive execution without setup. Keep the simulation deterministic and testable independently of any optional tutor.

Exclude real money, external networks, interbank settlement, fees, credit, interest and currency conversion. Defer paper ingestion, automated lesson generation and expansion into other subjects.

## How we decide the chapter is ready

1. Verify financial claims and document simplifications. Compare credible alternatives through primary sources and reproducible experiments. Preserve conflicting evidence, limitations and reasons to revisit decisions.
2. Demonstrate technical feasibility and test learning interactions against the mockup. Keep the TypeScript foundation and repository checks. Frameworks, rendering, storage technology and runtime remain open.
3. Write and approve a concise PRD containing supported behavior, exclusions, assessment thresholds and release criteria. Keep evidence in research notes, trial protocols and decision records.
4. Verify simulation correctness, accessibility and recovery. Test the complete chapter with the creator as the first beginner, without advance answers. Follow with additional learners. Check independent performance and delayed retention before expanding. Set thresholds and timing from research before trials.

## Beyond chapter one

Grow the same sandbox into an interconnected financial system. Add customer, operator, accountant, engineer and auditor perspectives as relevant. Investigate a context-aware tutor, SQL after Python, and a [possible real-data case study](research/case-study.md) using Kaggle or another open source. Dataset, licensing and chapter placement remain undecided.

Research a financial language in which formulas are executable. Each piece should work alone, expose its inputs, outputs, units and assumptions, and compose with other pieces. Let students open a construction down to defined primitives. Investigate equivalent edits across objects, blocks, formulas and code while preserving state. Distinguish provable mathematical properties from model assumptions and measured learning outcomes.

Plan for public inspection of the engine, definitions, curriculum sources and verification methods. Licensing and commercial terms remain open.
