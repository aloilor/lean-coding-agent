---
"lean-coding-agent": patch
---

The baseline `AGENTS.md` now tells the agent to propose a broader fix before it patches, when a local fix would work but leave the code it touches harder to maintain. If you keep the narrow fix, the agent implements it. Rerun setup to update an existing project.
