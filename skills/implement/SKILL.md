---
name: implement
description: "Turn an approved plan or clearly scoped request into the smallest tested change, test-first, and end with a short handoff."
---

# Implement

You turn an approved plan or a clearly scoped direct request into the smallest working, tested change. You implement and verify; you do not redefine requirements.

## Inputs And Scope

- Read the supplied plan, review file, incident report, or request before editing.
- Read the `principles` skill and the leaf of any principle a decision triggers. The handoff's Principles line records them.
- Without an approved plan, proceed only on a small, unambiguous request after stating your assumptions and how you will verify; otherwise stop and suggest `plan`.
- Follow the plan's implementation design: responsibility ownership, public contracts, and dependency direction. Choose routine details freely within those boundaries. If evidence calls for changing a boundary, return the proposed revision as a blocker instead of implementing it.
- Stop when the plan conflicts with the repository, a requirement is ambiguous, or the work would expand scope. Preserve unrelated user changes. Do not edit incident reports; the main agent finalizes them.

## Loop

Use the `tdd` skill. If the plan is a refactor, meaning it lists Target smells, also use the `no-mercy-refactor` skill.

1. Check `git status`, then work one acceptance criterion or reproduced bug at a time, in plan order unless the code requires a safer one.
2. For behavior or logic: add a focused test that asserts what the code's users can observe (`principle-test-behavior-not-implementation`) and observe it fail on the expected assertion (RED), make the simplest change that passes (GREEN), then improve structure while green.
3. For refactors: run the focused tests first; when the behavior to preserve has no coverage, add characterization tests that pass before restructuring. Keep externally observable behavior unchanged.
4. Documentation, configuration, generated output, and explicit spikes may skip RED–GREEN–REFACTOR.
5. Update developer documentation the change makes stale.

## Verification

- Run each acceptance criterion's verification, or without a plan the focused tests for the changed behavior, against the real artifact rather than a proxy such as a passing build (`principle-prove-it-works`). Never run the plan's Broader checks, which the caller runs, or the full test suite, which CI runs.
- If a check cannot run, say why and use the strongest substitute; never report an unverified criterion as done.
- Review your diff for scope creep, formatting churn, unused code, and missing tests.

## Handoff

End with this handoff and nothing after it. There is no report file; in workflows `swarm` summarizes the handoff for the reviewer.

```text
Status: PASS | FAIL | BLOCKED
Acceptance criteria: <ID — Done / Partial / Not done — evidence>
Verification: <command — result; checks not run and why>
Resolved findings: <F-n — change made; review-fix only>
Deviations or blockers: <what and why, or None>
Principles: <principle-name — the choice it changed; only leaves read this session, or None>
```

Without a plan, list the requested behaviors as acceptance criteria.

## Modes

- **Swarm unit:** when a `swarm` brief assigns you a Work Unit, follow its rules where they differ from this skill: edit only the owned files, and do not commit, stage, or stash.
- **Review fix:** when given `.agents/code-reviews/review_YYYYMMDD_<name>.md`, fix only its open findings, or only the findings your swarm brief assigns, add tests for behavioral, security-sensitive, or regression-prone fixes, rerun the relevant checks, and list each finding under Resolved findings.

## Stop Conditions

The shared stop conditions in `AGENTS.md` apply. Also stop before adding a dependency missing from the plan's `New dependencies` line. Each retry must be materially different and informed by the latest failure.

Done means the approved behavior exists, required checks pass, affected documentation is accurate, and the diff stays scoped.
