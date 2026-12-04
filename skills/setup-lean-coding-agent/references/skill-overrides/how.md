# how override

This override extends the upstream `how` skill. When this file conflicts with the skill's default behavior, follow this file.

## Explain

Spawn the `explorer` subagent instead of a general-purpose one, and give it the same question and brief: `Agent` with `subagent_type: explorer` in Claude Code, `spawn_agent` with the `explorer` agent in Codex. Keep its configured model and reasoning effort. Setup defaults them to `haiku` with `xhigh` effort in Claude Code and `gpt-6-luna` with `xhigh` reasoning effort in Codex. If `explorer` is unavailable, follow the skill's default.
