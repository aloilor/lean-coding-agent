# how override

This override extends the upstream `how` skill. When this file conflicts with the skill's default behavior, follow this file.

## Explain

Spawn the sub-agent with the question and brief the skill gives, and set its model and effort:

- **Claude Code:** call `Agent` with `subagent_type: general-purpose`, `model: haiku`, and `effort: high`.
- **Codex:** call `spawn_agent` with `model: gpt-6-luna`, `reasoning_effort: high`, and `fork_turns: none`.
