---
name: plan
description: "Restate the goal, research viable approaches, run grill-with-docs-fork, and write an approvable plan at .agents/plans/ without implementing. Use when work should be explored, decided, and documented before implementation starts."
---

# Plan

Turn a request into one plan the user can approve before implementation starts.

## Goal, Research, And Interview

1. **Goal.** Read the request and applicable repository guidance. When the request names a task such as `TASK-012`, read its file in `docs/tasks/` as part of the request, and cover its "Done when" items in the acceptance criteria. Restate the goal in 1–3 sentences: the intended outcome, what done looks like, and hard constraints. When the request names a solution, identify the problem it solves so research is not anchored on that solution. If the goal remains unclear after reading the available context, ask the questions needed to settle it before researching.
2. **Research.** Explore code, documentation, and conventions to answer what evidence can answer. For non-trivial work, identify 2–3 genuinely viable approaches, starting from existing code, established patterns, and libraries. Compare what each optimizes for and its costs and risks, then recommend one. Do not add strawman options; when only one approach is reasonable, state why. Read the `principles` skill and the leaf of any principle a decision triggers, such as `principle-redesign-from-first-principles` when a new requirement lands in an existing design or `principle-laziness-protocol` when sizing the change. The plan's Principles Applied section records them. If the request needs more than one plan, because it would take more than 10 Work Units or the user could not review the plan in one sitting, say why, recommend the `split-into-tasks` skill, and stop before the interview. Run that skill only if the user agrees.
3. **Interview.** Load and follow the `grill-with-docs-fork` skill. If it is unavailable, report the missing skill and stop planning. Put the approach choice and your recommendation in the first round unless only one approach is viable. If an answer changes the goal or constraints, revisit research before continuing.

## Plan

Read [references/plan.md](references/plan.md) and use it to write one plan. For calibration, read the example closest to the work: [small CLI change](references/examples/plan-small-change.md), [Django feature with concurrency and side effects](references/examples/plan-django-feature.md), or [complex TypeScript API feature](references/examples/plan-complex-feature.md); they show the expected depth, not content to copy. Write the plan at `.agents/plans/plan_YYYYMMDD_<name>.md`, or at the path supplied with the request. Keep the template's headings, scale detail to the work, replace placeholders and choices, and mark conditional sections `Not applicable` with a reason. Set Status to Approved only after the user explicitly approves and Open Questions is `None`. Beyond what the template shows:

- **Acceptance criteria** get stable IDs that implementation and review can trace, and cover the scenarios that matter. Each implementation step cites the IDs it serves.
- **Broader checks** are the cheapest checks that catch breakage between units or outside the changed files: typecheck, lint, build, and the test suites of the affected modules. Never list the full test suite; CI owns it. `swarm` is the only step that runs them, so write `None` only when the change does not touch shared behavior, API contracts, persistence, auth, security, or user-facing workflows.
- **Approaches Considered** lists only genuinely viable alternatives; when only one approach is reasonable, write `Single viable approach: <why>` instead. For bug fixes, compare repair options; alternative root causes belong to the diagnosis.
- **Interfaces And Contracts** gives signatures only for public interfaces that cross a module boundary, including class signatures with their constructors and public methods. Private members and internal helpers remain the implementer's choice. The section is required for refactors and bug fixes. For refactors, list the baseline captured before restructuring under broader checks.
- **Refactors:** read the `no-mercy-refactor` skill's Before Editing and Smell Catalog sections only. Use the Before Editing list to fill `Preserved:`, and name each targeted smell by its catalog name under Target smells. Order deletions before additions (`principle-subtract-before-you-add`). Order public interface changes in stages: add the new form, move callers, then delete the old one.
- **New dependencies:** prefer existing code and dependencies. When an established library is the simplest responsible option, name it with why existing options do not suffice, and raise it as a user decision.
- **Work Units** default to `Single unit`. Split only when the work that can run in parallel is a substantial share of the total, because every unit pays a fixed worker setup cost; if one unit holds most of the work and the others must wait for it, keep a single unit. Units in one wave own disjoint files (tests, configuration, and lockfiles included; `principle-separate-before-serializing-shared-state`), do not depend on each other, and can run their checks at the same time; a unit that needs another's output, or a shared file, goes in a later wave, or the units merge. Fix every decision two units share in Interfaces And Contracts so no unit decides it alone. Each unit ends in a state its own check verifies (`principle-sequence-verifiable-units`). Keep waves few and at most 10 units in total, and justify the split.
- **Implementation design** names the actual modules, classes, or functions that own important responsibilities. Scale it to the task without forcing classes or designing private methods.

Make the important implementation boundaries reviewable before approval. Routine implementation details remain the implementer's choice; changes to approved responsibility ownership, public contracts, or dependency direction require a plan revision and explicit user approval before implementation. Avoid deeper technical design unless requested or required by documented architecture. Preserve the requested scope: when the work turns out to belong to a different category, such as a refactor that reveals a behavior change, report the conflict instead of planning past it.

## Approval And Revisions

Present the plan path, recommended approach, grill outcome, resolved decisions, remaining blockers, and a brief note of what planning did not cover, and ask for explicit approval. Before approval, apply requested changes directly to the draft. After approval, add a `Revisions` section to the plan (date, change, approval reference) for each change and obtain approval again, so implementation and review can tell approved changes from drift. Raise a scope expansion or new material decision as a question first. Approval authorizes only the work described in the plan.

## Boundaries

Edit only the plan and the documentation grill-with-docs-fork maintains. Do not change production code or tests or start implementation. Keep existing user work intact. Stop and report whenever user input, missing evidence, or a stop condition blocks progress.
