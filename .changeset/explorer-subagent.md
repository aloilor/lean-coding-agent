---
"lean-coding-agent": minor
---

Bring back the `explorer` subagent, which looks up facts for `grilling` and explains code for `how`. You can choose its model during setup, or with `--explorer-model` for Codex and `--claude-explorer-model` for Claude Code. The defaults stay `gpt-6-luna` in Codex and `haiku` in Claude Code, both at `high` effort. To update an existing project, rerun setup. Setup overwrites a custom agent named `explorer`, so rename yours first. `swarm` now spawns `implementer` by name, without separate instructions for each tool.
