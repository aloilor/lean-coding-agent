---
"lean-coding-agent": minor
---

The baseline `AGENTS.md` now tells agents to ask before irreversible or outward-facing actions: force-pushing, deleting branches or data, publishing, sending messages, or changing shared infrastructure. Pushing a branch and opening a PR need no confirmation. Once the user confirms an action, the agent does not ask again for it in the same task. Rerun setup to update an existing project.
