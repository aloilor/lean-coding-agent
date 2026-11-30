# Plan: <name>

Status: Draft | Awaiting approval | Approved (<user approval reference>)

## Objective

The goal and what done looks like. Link the originating request, specification,
or incident when available. For bug fixes, state the confirmed root cause and
the repair contract.

## Evidence And Decisions

- Relevant code, documentation, or investigation evidence.
- Resolved user decisions and their rationale.
- Assumptions.

## Approaches Considered

### Recommended: <name>

What it is, why it fits this request best, and what it costs.

### Alternatives

| Approach | Optimizes for | Costs / risks | Why not chosen |
| --- | --- | --- | --- |
| <name> | <...> | <...> | <...> |

## Open Questions

Unresolved decisions that block approval, or "None".

## Scope And Boundaries

- Included work.
- Non-goals.
- Constraints.
- New dependencies: None | <package and why existing code or libraries do not suffice>

## Acceptance Criteria

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | <observable outcome or scenario> | <test, command, or manual check and its expected result> |

Broader checks: None | <full suite, lint, build, or refactor baseline>

## Implementation Steps

1. <step and affected area> (AC-1)

Reference patterns: None | <path — what the implementer should follow from it>

## Interfaces And Contracts (conditional)

New or changed public interfaces as signatures in the project's language:
classes with their constructors and public methods, exported functions, and
endpoints, CLI flags, events, or data shapes that cross a module boundary.

```<language>
// <path>
<class or function signature>
```

- Errors and invariants the interfaces guarantee.
- Preserved: existing behavior and interfaces that must stay unchanged or compatible.

## Implementation Design (conditional)

| Component | Action | Responsibility | Dependencies |
| --- | --- | --- | --- |
| <module, class, or function and path> | Add / Modify / Reuse | <responsibility and rules it owns> | <direct dependencies> |

<Non-obvious structure or runtime flow, when the table and steps do not make it clear.>

## Risks (conditional)

Material risks, mitigations, and rollback considerations.
