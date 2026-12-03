---
"lean-coding-agent": major
---

Rework `implement`: it no longer writes an implementation report. It ends with a short handoff in chat: status, acceptance-criteria status with evidence, verification results, resolved review findings, and deviations or blockers. In workflows, the main agent passes that handoff to the reviewer. `implement` also never runs the full suite or the plan's Broader checks; the workflow's main agent or `swarm` runs them. The skill is shorter: it drops rules already owned by `AGENTS.md`, the workflows, `plan`, and the `tdd` and `refactor` skills. `code-review` now checks test coverage in the diff instead of self-reported RED evidence. `swarm` workers return the same `implement` handoff, and the ownership check now relies only on `git status`. The `tdd` override no longer requires broader checks to pass.

BREAKING CHANGE: workflows no longer produce `.agents/implementation-reports/implementation_YYYYMMDD_<name>.md`, and `implement` no longer bundles `references/implementation-report.md`. To migrate, rerun setup to refresh the skills. You can delete `.agents/implementation-reports/`.
