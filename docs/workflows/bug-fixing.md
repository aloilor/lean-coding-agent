# Bug-Fixing Workflow

Use this workflow for bugs, regressions, failing tests, CI failures, and runtime errors. It investigates the cause before repair and records the approved repair plan, test-first implementation, and independent review. It adds an incident report only when you request one.

## Process

1. Run `grill-with-docs-fork` before diagnosing or planning. Inspect relevant code, callers, tests, project context, and documentation.
2. Have the bug diagnostician investigate and, only if an incident report was requested, draft `docs/incidents/incident_YYYYMMDD_<name>.md`. The main agent uses the evidence to write a plan at `.agents/plans/plan_YYYYMMDD_<name>.md`.
3. Present the symptom, evidence or likely cause, impact, proposed repair, and verification plan. Get explicit approval before changing production or test code.
4. After approval, have the implementer reproduce the failure and fix the root cause test-first, then return a short handoff with verification results and deviations.
5. Have the code reviewer review the repair and regression coverage. On `FAIL`, resolve the blocking findings and repeat review. On `BLOCKED`, supply the missing input and rerun the review.
6. The main agent runs relevant broader checks, finalizes any requested incident report with the confirmed facts, and closes out the repair. If it expands into feature behavior or contract work, stop and ask for user direction.

## Artifacts

- Incident report, only on request: `docs/incidents/incident_YYYYMMDD_<name>.md`
- Approved plan: `.agents/plans/plan_YYYYMMDD_<name>.md`
- Review, updated on each pass: `.agents/code-reviews/review_YYYYMMDD_<name>.md`

## Flow

```mermaid
flowchart TD
    A[Bug report] --> B[grill-with-docs-fork]
    B --> C[Bug diagnostician]
    C --> D[Draft repair plan and any requested incident report]
    D --> E[User approval]
    E --> F[Implementer]
    F --> G[RED: failing test reproduces the bug]
    G --> H[GREEN: fix the root cause]
    H --> I[Run focused verification]
    I --> J{Bug fixed and no regression?}
    J -->|No| G
    J -->|Yes| K[Implementer handoff]
    K --> L[Code reviewer]
    L --> M{Review result}
    M -->|PASS| N[Main agent: broader checks, finalize any requested incident report]
    M -->|FAIL| F
    M -->|BLOCKED| O[Supply the missing input]
    O --> L
```

Canonical instructions: [workflow-bug-fixing](../../skills/workflow-bug-fixing/SKILL.md).
