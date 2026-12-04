# Review: orders-list-json-output

## Verdict

Verdict: PASS
Counts: CRITICAL 0, HIGH 0, MEDIUM 0, LOW 0
Reason: all three acceptance criteria are met and tested; no findings.

## Pass Log

| Pass | Reviewed change | Verdict | Checks run by the reviewer |
| --- | --- | --- | --- |
| 1 | Unstaged diff: `orders-list.ts`, its test, README | PASS | `npm test -- orders-list`: 6 passed; `node bin/cli.js orders list --help` lists `--json` |

## Findings

No findings.

## Coverage

| Check | Status | Evidence |
| --- | --- | --- |
| Correctness | Checked | Built-in `code-review` at `high` raised no leads. Manual read: filters run before `formatOutput()`, so JSON and table show the same orders. |
| Plan fidelity | Checked | AC-1 to AC-3 traced. Uses `formatOutput()` as planned; no new dependencies. |
| Security | Not applicable | Local CLI output; no new input parsing, sinks, or sensitive fields beyond those the table already prints. |
| Tests | Checked | The new JSON case fails when `--json` is ignored (flip check); existing table cases are unchanged. |
| Design | Not applicable | Six-line change that reuses the existing helper. |
| Documentation | Checked | Help text and README list-commands example updated. |

## Out Of Scope

None.
