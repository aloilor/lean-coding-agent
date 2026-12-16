---
"lean-coding-agent": major
---

Replace `grilling-fork` and `grill-me-fork` with Matt Pocock's upstream `grilling` and `grill-me` skills, which setup now installs. `grill-with-docs-fork` and `define-conventions` now run `grilling`. Remove the `explorer` subagent. The bundled `grilling` and `how` overrides now tell the agent to spawn a general-purpose sub-agent on `haiku` at `high` effort in Claude Code, or on `gpt-6-luna` at `high` reasoning effort in Codex.

BREAKING CHANGE: the `grilling-fork` and `grill-me-fork` skills, the `explorer` subagent, and the `--explorer-model` and `--claude-explorer-model` setup options are removed. To migrate:

1. Run `npx skills remove grilling-fork grill-me-fork`.
2. Run `npx skills update -p`.
3. Delete the `how` line from `.agents/skill-overrides/INDEX.md`, because setup keeps existing entries and the old line names `explorer`.
4. Rerun setup without the removed options. It installs the new skills and overrides, and deletes the `explorer` agent files.
