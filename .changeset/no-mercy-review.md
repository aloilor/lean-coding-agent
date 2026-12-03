---
"lean-coding-agent": major
---

Rename `code-review` to `no-mercy-review` so it no longer hides Claude Code's built-in `/code-review`, and cut it roughly in half. In Claude Code the reviewer now runs the built-in `code-review` at `high` to hunt correctness bugs and verifies its leads; elsewhere it does that hunt itself. The security and design-smell tables become short lists, and the reviewer re-reads every cited line before reporting. When test coverage is doubtful, it inverts one condition the change adds to check that the tests catch it. Verdicts now match the `implement` handoff and `swarm`: `PASS`, `FAIL`, or `BLOCKED`, with no separate `WARNING`. A review keeps one file, `.agents/code-reviews/review_YYYYMMDD_<name>.md`, updated on each pass, and the review template is trimmed to verdict, pass log, findings, coverage, and out-of-scope notes, with three worked examples. Incident finalization moves from the reviewer to the main agent, after the final checks, so the reviewer edits only its review file.

BREAKING CHANGE: the `code-review` skill is renamed to `no-mercy-review`, verdicts change from `APPROVE`/`WARNING`/`BLOCK` to `PASS`/`FAIL`/`BLOCKED`, and review files drop the `_pass_N` suffix. To migrate, run `npx skills remove code-review`, then rerun setup to install `no-mercy-review` and refresh the `code-reviewer` agent.
