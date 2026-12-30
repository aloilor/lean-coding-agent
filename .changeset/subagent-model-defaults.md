---
"lean-coding-agent": minor
---

The `implementer` and `bug-diagnostician` subagents now default to a stronger model at `low` effort. In Codex they use `gpt-6.2-sol` instead of `gpt-6-luna`, and in Claude Code they use `opus` instead of `haiku`. Their effort was `xhigh`. The `code-reviewer` subagent now runs at `medium` effort instead of `low` in both tools. On Artificial Analysis, Opus 5.6 at `low` costs about as much per task as Haiku 5.5 at `xhigh` and scores much higher. To update an existing project, update your skills and rerun setup. The new effort also applies if you choose another model for these subagents.
