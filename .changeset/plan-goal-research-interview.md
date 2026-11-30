---
"lean-coding-agent": major
---

Rework the `plan` skill into a standalone goal → research → interview flow. It restates the goal, compares viable approaches and recommends one, then runs `lean-grill-with-docs` until the requirements are clear. Plans gain an Approaches Considered section, reference patterns, and public interface signatures, including class signatures. Acceptance criteria and verification merge into one table, and Revisions appears only when an approved plan changes. The skill now bundles small, Django, and complex example plans.

Remove the `workflow-planning` skill. Run `plan` directly to plan without implementing.

Remove the `planner` subagent. The feature, refactor, and bug-fixing workflows now run `plan` in the main session, so the grill asks you directly instead of relaying questions through a subagent. Planning uses your session's model, and setup no longer accepts `--planner-model` or `--claude-planner-model`.

Upgrading: rerun setup without the planner model options. It refreshes the `plan` skill and deletes the old `planner` agent from `.codex/agents/` and `.claude/agents/`. Delete the installed `workflow-planning` skill folder yourself.
