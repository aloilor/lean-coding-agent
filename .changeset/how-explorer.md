---
"lean-coding-agent": minor
---

`how` now explains code through the `explorer` subagent instead of a general-purpose one, through a new shipped `how` skill override. The explanation runs on explorer's configured model instead of your session's model. `explorer` now uses `xhigh` reasoning effort instead of `high`, in both Codex and Claude Code, which also applies when `grilling-fork` uses it to look up facts. Rerun setup to get the override and the new effort.
