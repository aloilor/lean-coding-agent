# Bug-fixing workflow

Use this workflow for bugs, regressions, failing tests, CI failures, and runtime errors. It investigates the cause before repair and records the approved repair plan, test-first implementation, and independent review. It adds an incident report only when you request one.

## Process

1. Have the bug diagnostician reproduce the failure and find the likely root cause. Only if an incident report was requested, it drafts `docs/incidents/incident_YYYYMMDD_<name>.md`.
2. Run `plan` with the investigation. It runs `grill-with-docs-fork` and writes a repair plan at `.agents/plans/plan_YYYYMMDD_<name>.md`.
3. Present the symptom, evidence or likely cause, impact, proposed repair, and verification plan. Get explicit approval before changing production or test code.
4. After approval, run `swarm` on the plan. Its implementers reproduce the failure and fix the root cause test-first, each returning a short handoff. Swarm runs the plan's broader checks once and summarizes the results. A gap or blocker goes to the user before review.
5. Have the code reviewer review the repair and regression coverage. On `FAIL`, the reviewer groups the blocking findings into Work Units and `swarm` fixes them, then review repeats. When a finding stays open after a fix round, the main agent applies `principle-attack-the-premise` and tests the premise the failed fixes share before the next round. On `BLOCKED`, supply the missing input and rerun the review.
6. The main agent inspects the final diff, finalizes any requested incident report with the confirmed facts, closes the linked task if there is one, and closes out the repair. If it expands into feature behavior or contract work, stop and ask for user direction.

## Artifacts

- Incident report, only on request: `docs/incidents/incident_YYYYMMDD_<name>.md`
- Approved plan: `.agents/plans/plan_YYYYMMDD_<name>.md`
- Review, updated on each pass: `.agents/code-reviews/review_YYYYMMDD_<name>.md`

## Flow

```mermaid
flowchart TD
    A[Bug report] --> B[Bug diagnostician and any requested incident draft]
    B --> C[plan with grill-with-docs-fork]
    C --> D[Repair plan]
    D --> E[User approval]
    E --> S[Swarm: one implementer per Work Unit]
    S --> F[Implementer]
    F --> G[RED: failing test reproduces the bug]
    G --> H[GREEN: fix the root cause]
    H --> I[Run focused verification]
    I --> J{Bug fixed and no regression?}
    J -->|No| G
    J -->|Yes| K[Broader checks and swarm summary]
    K --> L[Code reviewer]
    L --> M{Review result}
    M -->|PASS| N[Main agent: closeout, finalize any requested incident report]
    M -->|FAIL| R[Swarm fixes the review's Work Units]
    R --> L
    M -->|BLOCKED| O[Supply the missing input]
    O --> L
```

Canonical instructions: [workflow-bug-fixing](../../skills/workflow-bug-fixing/SKILL.md).
