# Review: double-refund-on-cancel

## Verdict

Verdict: BLOCKED
Counts: CRITICAL 0, HIGH 0, MEDIUM 0, LOW 0
Reason: the approved plan `.agents/plans/plan_20261201_double-refund-on-cancel.md`
does not exist, so the repair cannot be checked against the approved root cause
and scope. The main agent should supply the plan's path, then rerun this review.

## Pass Log

| Pass | Reviewed change | Verdict | Checks run by the reviewer |
| --- | --- | --- | --- |
| 1 | Unstaged diff: `orders/services.py`, `orders/tests/test_cancel_order.py` | BLOCKED | `pytest orders/tests/test_cancel_order.py`: 9 passed |

## Findings

No findings in the checks that could run.

## Coverage

| Check | Status | Evidence |
| --- | --- | --- |
| Correctness | Checked | Built-in `code-review` at `high` raised no leads. The fix moves `refund_payment` into `transaction.on_commit()` once. |
| Plan fidelity | Incomplete | No approved plan to trace; the handoff cites one at the missing path. |
| Security | Checked | No new inputs or sinks; the ownership check before cancel is unchanged. |
| Tests | Checked | `test_cancel_refunds_once` fails on the parent commit with 2 refund calls. |
| Design | Checked | One-line move inside `cancel_order()`; no smells. |
| Documentation | Not applicable | Internal fix; no developer documentation describes refund timing. |

## Out Of Scope

None.
