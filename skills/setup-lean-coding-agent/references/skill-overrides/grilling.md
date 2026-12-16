# grilling override

This override extends the upstream `grilling` skill. When this file conflicts with the skill's default behavior, follow this file.

## Fact-finding sub-agent

When the skill tells you to dispatch a sub-agent to find a fact, set its model and effort:

- **Claude Code:** call `Agent` with `subagent_type: general-purpose`, `model: haiku`, and `effort: high`.
- **Codex:** call `spawn_agent` with `model: gpt-6-luna`, `reasoning_effort: high`, and `fork_turns: none`.

If you can't dispatch a sub-agent, look the fact up yourself.
