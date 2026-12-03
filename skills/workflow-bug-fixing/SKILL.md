---
name: workflow-bug-fixing
description: Workflow for bugs, failing tests, CI failures, runtime errors, and regressions, from local repairs through consequential investigations.
disable-model-invocation: true
---

# Bug Fixing Workflow

Use this workflow for bugs and failures. Every run produces a user-approved plan and a review file. The plan records the symptom, evidence, likely root cause, impact, proposed repair, verification, and non-goals in proportion to the failure's consequences.

Create an incident report only on request; offer one for an outage, data loss, or security exposure.

The main agent orchestrates this workflow and owns user communication, repair approval, and closeout; `bug-diagnostician` owns investigation. Follow the shared scaffolding in `AGENTS.md` — **Workflow Delegation** and **Shared Stop Conditions**.

## Steps

1. **Investigate and plan.** Run `$plan` in the main session with the request. After the grill, spawn `bug-diagnostician` to inspect the relevant code, callers, tests, project context, and documentation and return its investigation, drafting `docs/incidents/incident_YYYYMMDD_<name>.md` only if requested. Write the repair plan from that investigation's evidence and repair contract.
2. **Approve the repair plan.** The main agent presents the completed plan with the symptom, evidence or likely root cause, proposed repair, impact, and verification plan. Obtain explicit user approval of the plan before changing production or test code; this approval authorizes only the repair described in that plan.
3. **Reproduce and fix test-first.** After plan approval, spawn `implementer` with the approved plan and any incident report. Apply `$tdd`; prefer an existing failing test, otherwise add the smallest focused regression test and observe RED. Make the smallest root-cause change that turns the regression test GREEN, then refactor only while green. The implementer returns its handoff.
4. **Review independently.** Spawn `code-reviewer` with the approved plan, the implementer's handoff, changed files, tests, and any incident report. The reviewer checks root-cause correctness, regression coverage, security, scope, and code smells, records the review in `.agents/code-reviews/review_YYYYMMDD_<name>.md`, updating it on each pass.
5. **Resolve and verify.** On `FAIL`, send only the blocking findings back to `implementer`, preserve the approved plan, rerun the focused regression test, and repeat review until `PASS` or a Shared Stop Condition triggers. On `BLOCKED`, supply the missing input or ask the user, then rerun the review. Run relevant broader checks, inspect the final diff, and perform the main-agent closeout review. If an incident report was requested, finalize it after those checks: confirm Root Cause, Fix, and Verification against the handoff, the review, and the final checks, reduce Investigation to the durable evidence, and update Follow-ups and Status.

If the repair expands into feature-level behavior or contract work, stop and request user direction; do not switch workflows automatically.

In the final response, identify the artifact paths, independent reviewer verdict, and main-agent closeout review. Report the confirmed root cause, repair, exact verification results, residual risks, and omissions.
