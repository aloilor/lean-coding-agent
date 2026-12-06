# Review: <name>

<!-- One file per review: update it in place on every pass. Keep finding IDs
stable, number new findings after the highest existing ID, and remove this
comment. -->

## Verdict

Verdict: PASS | FAIL | BLOCKED
Counts: CRITICAL <n>, HIGH <n>, MEDIUM <n>, LOW <n>
Reason: <brief justification; for BLOCKED, the missing input>

## Pass Log

| Pass | Reviewed change | Verdict | Checks run by the reviewer |
| --- | --- | --- | --- |
| 1 | <commit or diff> | <verdict> | <commands and results> |

## Findings

Ordered by severity, or "No findings." Keep resolved and withdrawn findings
listed.

### F-1: [<severity>] <title> — Open | Resolved | Regressed | Withdrawn

- Location: <file:line>
- Failure: <trigger and incorrect outcome>
- Evidence: <why existing guards, callers, or tests do not prevent it; snippet for HIGH or CRITICAL>
- Fix: <smallest responsible correction>
- Blocking: yes | no

## Work Units

<!-- On FAIL only; remove this section otherwise. Cover every open blocking
finding. -->

Single unit | split for parallel fixes with `swarm`:

| Unit | Findings | Owns (files) | Wave | Verification |
| --- | --- | --- | --- | --- |
| U-1 | F-1 | <every file the unit may write, tests included> | 1 | <command and expected result> |

Split justification: <why these units are independent, or remove for a single unit>

## Coverage

Explain every `Incomplete` status in its row.

| Check | Status | Evidence |
| --- | --- | --- |
| Correctness | Checked / Incomplete | <built-in code-review run or manual hunt; leads adopted or dropped> |
| Plan fidelity | Checked / Not applicable / Incomplete | <requirement IDs traced, dependencies, deviations> |
| Security | Checked / Not applicable / Incomplete | <classes inspected; why others do not apply> |
| Tests | Checked / Not applicable / Incomplete | <coverage of changed behavior; refactor baselines> |
| Design | Checked / Not applicable / Incomplete | <smells inspected> |
| Documentation | Checked / Not applicable / Incomplete | <docs updated, missing, or stale> |

## Principles Applied

Name each principle that shaped a decision and the specific choice it changed,
or "None". Cite only principles whose leaf SKILL.md you read this session; the
`principles` skill lists them.

- **principle-<name>**: <the choice it changed>

## Out Of Scope

Pre-existing defects and observations about untouched code, or "None." These
are not repair work.
