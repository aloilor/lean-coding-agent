---
name: no-mercy-refactor
description: "Restructure code without changing its externally observable behavior, one verified step at a time, removing the design smells the plan targets. Use for behavior-preserving refactors, cleanup, and restructuring."
---

# No-Mercy Refactor

A refactor changes how code works, never what it does. No mercy means every step is proven green, nothing outside the targets gets touched, and you stop only when every targeted smell is gone. It does not mean rewriting code you happen to dislike.

## Before Editing

1. **Pin the contract.** List what must not change: return values, error types and messages, side effects and their order, public signatures and exports, serialized formats, and the logs or metrics something consumes. Read callers to find what they rely on.
2. **Run the baseline.** Run the focused tests and see them pass before touching code. When the behavior to preserve has no tests, add characterization tests that pass against the current code, quirks and bugs included.
3. **Name the targets.** Read the smells listed under the plan's Target smells, find each in the catalog below, and pick the move that removes it.

## Loop

1. Make one named refactoring per step, such as a rename, extract, inline, or move, using the move you picked for each target. Take the deleting steps before the adding ones (`principle-subtract-before-you-add`).
2. Rerun the focused tests after every step. When they fail, revert the step and take a smaller one; do not patch forward.
3. Change a public interface in stages: add the new form, move every caller to it, then delete the old one, staying green throughout.
4. Delete whatever the step made unused.

## Behavior-Drift Traps

Check each step for changes that pass a weak test suite but alter behavior:

- Defaults and empty values: which values count as missing (null, zero, empty string, empty collection), and changed default values.
- Evaluation order, short-circuiting, and how many times an expression or side effect runs.
- Errors: their type and message, and whether they are raised, returned, or swallowed.
- Timing: synchronous versus asynchronous execution, and whether a call is awaited or left running in the background.
- Aliasing: mutating versus copying, shared references, and the iteration order of collections.
- Binding and visibility: what moved code captures (its receiver or loop variables), and what the module exposes publicly.

## Smell Catalog

Fix only the smells the approved plan targets, and leave no step in a state that adds a new one. Report other smells you notice as out of scope instead of fixing them.

- Oversized code (a method over 50 lines, a file or class over 600 lines, or nesting over 3 levels deep): split it by responsibility when its parts do unrelated jobs.
- Duplicated code (the same logic written in more than one place): extract the shared concept so one fix covers every use.
- Feature envy (a function mostly reads or changes another object's data rather than its own): move it onto the object that owns that data.
- Data clumps or long parameter lists (the same few values always passed around together): bundle them into one type.
- Primitive obsession (a domain concept with rules, such as an email, money, or an ID, passed around as a bare string or number, so every caller re-checks it or mixes it up): give it its own type that enforces those rules once.
- Repeated type switches (the same `switch` or `if` chain on a kind or type field in several places): use polymorphism or one shared lookup map so a new case is added once.
- Shotgun surgery (one change forces edits across many files) or divergent change (one file changes for many unrelated reasons): group code that changes together and split code that changes for different reasons.
- Speculative generality (parameters, hooks, or abstractions for needs nobody has yet): delete the unused flexibility.
- Defensive code for impossible states (try/catch, null checks, or fallbacks for states no caller can produce): delete it and validate at the system boundary instead.
- Message chains (`a.b().c().d()`, so the caller depends on the whole object path): ask the nearest object for the result directly.
- Middle man or lazy class (a wrapper or class that only forwards calls and adds no behavior): inline it.
- Refused bequest (a subclass ignores or overrides away most of what it inherits) or broken substitutability (a subclass can't safely stand in for its parent): replace the inheritance with composition.
- Dead code (functions, branches, imports, or variables that nothing uses any more): remove what the change made unused.

## Never

- Fix a bug you find. Keep it pinned by a test and report it as a deviation.
- Add validation, error handling, logging, or new cases. Those are behavior changes.
- Introduce a pattern or abstraction for a need the code does not have today.
- Weaken, skip, or rewrite a test to reach green. A test that breaks under a true refactor was coupled to implementation details; report it instead.

Done means every targeted smell is gone, the contract is unchanged, the baseline and focused tests pass, and the diff contains nothing beyond the targets.
