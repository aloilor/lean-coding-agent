# Swarm Report: <name>

Plan: <path to the approved plan>
Result: Complete | Stopped at wave <n> — <reason>

<!-- Keep the headings and scale detail to the run. Replace placeholders;
remove drafting guidance from the completed report. Summarize handoffs; do not
paste raw worker output. Fill Changed files from `git status`, matched to each
unit's owned files. -->

## Units

| Unit | Wave | Status | Changed files | Acceptance criteria | Verification | Retries |
| --- | --- | --- | --- | --- | --- | --- |
| U-1 | 1 | PASS / FAIL / BLOCKED / Gap / Not run | <paths> | <ID — status> | <command — result> | 0 / 1 |

## Ownership Checks

| Wave | Result |
| --- | --- |
| 1 | Clean / <stray paths and the unit that wrote them> |

## Broader Checks

| Command or check | Result |
| --- | --- |
| <command> | Pass / Fail / Not run — <reason> |

## Gaps, Blockers, And Deviations

Units that missed twice, BLOCKED handoffs and the decision they need, and
deviations workers reported, or "None".

## Residual Risks

Risks, manual checks, and skipped verification the next step should know, or
"None". Swarm does not review; name the suggested next step, such as
`$no-mercy-review`.
