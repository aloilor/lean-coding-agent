---
name: workflow-refactor
description: Workflow for behavior-preserving restructuring, from local cleanup through complex refactors.
disable-model-invocation: true
---

# Code Refactoring Workflow

The main agent orchestrates this workflow and owns user communication, plan approval, and closeout. Follow the **Workflow delegation** and **Shared stop conditions** sections of `AGENTS.md`.

## Steps

1. **Plan.** Run `$plan` in the main session with the request. Get explicit user approval of the plan before implementation.
2. **Implement.** Run `$swarm` in the main session on the approved plan.
3. **Review and fix.** Spawn `code-reviewer` with the approved plan and swarm's summary. On `FAIL`, run `$swarm` on the review file, then review again. On `BLOCKED`, supply the missing input or ask the user, then review again. Repeat until `PASS` or a Shared Stop Condition triggers. When a finding stays open after a fix round, read and apply `principle-attack-the-premise` before the next round: write down the premise the failed fixes share and test it directly. If it does not hold, give the next round the corrected premise, or revise the plan through `$plan` when the premise came from the plan.
4. **Close out.** If the plan listed no broader checks and the change touches shared behavior, API contracts, persistence, auth, security, or user-facing workflows, run the project's broader checks yourself. Inspect the final diff with `git diff HEAD`, since swarm leaves its changes staged. Report the artifact paths, the reviewer's verdict, the preserved behavior, the structural improvement, exact verification results, residual risks, and omissions.

Whenever swarm reports a gap or a `BLOCKED` unit, stop and bring it to the user instead of reviewing. A plan problem goes back through `$plan` as a revision. If the work reveals a behavior change, stop and ask the user for direction; do not switch workflows automatically.
