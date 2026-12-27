# Feature development workflow

Use this workflow for a feature or behavior change, from a small change through a cross-cutting feature. It establishes an approved plan, test-first implementation, independent review, and main-agent verification.

## Process

1. Run `grill-with-docs-fork`, inspect the relevant code and documentation, then write a plan at `.agents/plans/plan_YYYYMMDD_<name>.md`. Get explicit user approval before implementation.
2. After approval, run `swarm` on the plan. It starts one implementer per Work Unit, wave by wave; each works test-first through RED, GREEN, and REFACTOR and returns a short handoff. Swarm runs the plan's broader checks once and summarizes the results. A gap or blocker goes to the user before review.
3. Have the code reviewer assess the change independently and record the review in `.agents/code-reviews/review_YYYYMMDD_<name>.md`, updating it on each pass.
4. On `FAIL`, the reviewer groups the blocking findings into Work Units and `swarm` fixes them, then review repeats. When a finding stays open after a fix round, the main agent applies `principle-attack-the-premise` and tests the premise the failed fixes share before the next round. On `BLOCKED`, supply the missing input and rerun the review.
5. The main agent inspects the final diff, closes the linked task if there is one, and reports behavior, verification, and residual risks.

## Artifacts

- Approved plan: `.agents/plans/plan_YYYYMMDD_<name>.md`
- Review, updated on each pass: `.agents/code-reviews/review_YYYYMMDD_<name>.md`

## Flow

```mermaid
flowchart TD
    A[Feature request] --> B[Main agent runs plan]
    B --> C[grill-with-docs-fork]
    C --> D[Implementation plan]
    D --> E[User approval]
    E --> S[Swarm: one implementer per Work Unit]
    S --> F[Implementer]
    F --> G[RED: write one failing behavior test]
    G --> H[GREEN: simplest code that passes]
    H --> I[REFACTOR: improve clarity while tests pass]
    I --> J[Run focused verification]
    J --> K{More behaviors to cover?}
    K -->|Yes, next slice| G
    K -->|No| L[Broader checks and swarm summary]
    L --> M[Code reviewer]
    M --> N{Review result}
    N -->|PASS| O[Main-agent closeout]
    N -->|FAIL| R[Swarm fixes the review's Work Units]
    R --> M
    N -->|BLOCKED| P[Supply the missing input]
    P --> M
```

Canonical instructions: [workflow-feature-development](../../skills/workflow-feature-development/SKILL.md).
