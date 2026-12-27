# Refactoring workflow

Use this workflow to restructure code while preserving its behavior and contracts. It establishes a baseline, makes small changes while focused checks stay green, and uses an independent review to catch behavior drift.

## Process

1. Run `grill-with-docs-fork`, inspect the code area, callers, tests, and project documentation, then plan the preserved behavior, scope, risks, documentation impact, and verification.
2. Save the plan as `.agents/plans/plan_YYYYMMDD_<name>.md` and get explicit user approval before implementation. If inspection reveals a behavior change, stop and ask for direction.
3. After approval, run `swarm` on the plan. It starts one implementer per Work Unit, wave by wave. Each establishes focused test baselines, adds characterization tests when needed, and makes one small behavior-preserving change at a time, rerunning focused tests after meaningful steps.
4. Swarm runs the plan's broader checks once and summarizes the results; a gap or blocker goes to the user before review. Have the code reviewer check for behavior drift, scope creep, missed tests, unnecessary abstraction, and stale documentation. Record the review in `.agents/code-reviews/review_YYYYMMDD_<name>.md`, updating it on each pass.
5. On `FAIL`, the reviewer groups the blocking findings into Work Units and `swarm` fixes them, then review repeats. When a finding stays open after a fix round, the main agent applies `principle-attack-the-premise` and tests the premise the failed fixes share before the next round. On `BLOCKED`, supply the missing input and rerun the review. The main agent runs final verification, closes the linked task if there is one, and closes out the refactor.

## Artifacts

- Approved plan: `.agents/plans/plan_YYYYMMDD_<name>.md`
- Review, updated on each pass: `.agents/code-reviews/review_YYYYMMDD_<name>.md`

## Flow

```mermaid
flowchart TD
    A[Refactor request] --> B[Main agent runs plan]
    B --> C[grill-with-docs-fork]
    C --> D[Plan behavior to preserve, scope, and verification]
    D --> E[User approval]
    E --> S[Swarm: one implementer per Work Unit]
    S --> F[Implementer]
    F --> G[Confirm baseline tests green]
    G --> H[Apply one behavior-preserving change]
    H --> I[Run tests]
    I --> J{Behavior unchanged and refactor complete?}
    J -->|No| H
    J -->|Yes| K[Broader checks and swarm summary]
    K --> L[Code reviewer]
    L --> M{Review result}
    M -->|PASS| N[Main-agent closeout]
    M -->|FAIL| R[Swarm fixes the review's Work Units]
    R --> L
    M -->|BLOCKED| O[Supply the missing input]
    O --> L
```

Canonical instructions: [workflow-refactor](../../skills/workflow-refactor/SKILL.md).
