# Plan: <name>

Status: Draft | Awaiting approval | Approved (<user approval reference>)

## Objective

The goal and what done looks like. Link the originating request, task,
specification, or incident when available. For bug fixes, state the confirmed root cause and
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

## Principles Applied

Name each principle that shaped a decision and the specific choice it changed,
or "None". Cite only principles whose leaf SKILL.md you read this session; the
`principles` skill lists them.

- **principle-<name>**: <the choice it changed>

## Open Questions

Unresolved decisions that block approval, or "None".

## Scope And Boundaries

- Included work.
- Non-goals.
- Constraints.
- New dependencies: None | <package and why existing code or libraries do not suffice>
- Target smells (refactors only): <smell name from the `no-mercy-refactor` catalog — where it occurs>

## Acceptance Criteria

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | <observable outcome or scenario> | <test, command, or manual check and its expected result> |

Broader checks: None | <typecheck, lint, build, affected modules' suites, or refactor baseline>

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

## Work Units

Single unit | split for parallel implementation with `swarm`:

| Unit | ACs | Owns (files) | Wave | Uses contracts | Verification |
| --- | --- | --- | --- | --- | --- |
| U-1 | AC-1 | <every file the unit may write, tests included> | 1 | <Interfaces And Contracts entries, or None> | <command and expected result> |

Split justification: <why these N units, why each wave's units are independent,
and why the waves are ordered this way>

## Risks (conditional)

Material risks, mitigations, and rollback considerations.
