# grilling override

This override extends the upstream `grilling` skill. When this file conflicts with the skill's default behavior, follow this file.

## Fact-finding sub-agent

When the skill tells you to dispatch a sub-agent to find a fact, spawn the `explorer` subagent. If `explorer` is unavailable, look the fact up yourself.
