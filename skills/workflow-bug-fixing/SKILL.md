---
name: workflow-bug-fixing
description: Workflow for bugs, failing tests, CI failures, runtime errors, and regressions, from local repairs through consequential investigations.
disable-model-invocation: true
---

# Bug Fixing Workflow

The main agent orchestrates this workflow and owns user communication, repair approval, and closeout. Follow the **Workflow delegation** and **Shared stop conditions** sections of `AGENTS.md`.

Create an incident report only on request; offer one for an outage, data loss, or security exposure.

## Steps

1. **Diagnose.** If the report lacks the symptom or the expected behavior, ask the user first. Spawn `bug-diagnostician` with the report, and ask it to draft `docs/incidents/incident_YYYYMMDD_<name>.md` only if an incident report was requested. If the investigation returns `BLOCKED`, bring the blocker to the user before planning.
2. **Plan.** Run `$plan` in the main session with the request and the investigation. Present the symptom, evidence or likely root cause, impact, proposed repair, and verification, and get explicit user approval. It authorizes only the repair the plan describes.
3. **Repair.** Run `$swarm` in the main session on the approved plan.
4. **Review and fix.** Spawn `code-reviewer` with the approved plan and swarm's summary. On `FAIL`, run `$swarm` on the review file, then review again. On `BLOCKED`, supply the missing input or ask the user, then review again. Repeat until `PASS` or a Shared Stop Condition triggers. When a finding stays open after a fix round, read and apply `principle-attack-the-premise` before the next round: write down the premise the failed fixes share and test it directly. If it does not hold, give the next round the corrected premise, or revise the plan through `$plan` when the premise came from the plan.
5. **Close out.** Inspect the final diff with `git diff HEAD`, since swarm leaves its changes staged. If the plan links a task in `docs/tasks/`, close the task as that folder's `README.md` describes. If an incident report was requested, finalize it: confirm Root Cause, Fix, and Verification against swarm's summary, the review, and the final checks, reduce Investigation to the durable evidence, and update Follow-ups and Status. Report the artifact paths, the reviewer's verdict, the confirmed root cause, the repair, exact verification results, residual risks, and omissions.

Whenever swarm reports a gap or a `BLOCKED` unit, stop and bring it to the user instead of reviewing. A plan problem goes back through `$plan` as a revision. If the repair expands into feature-level behavior or contract work, stop and ask the user for direction; do not switch workflows automatically.
