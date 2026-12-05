---
"lean-coding-agent": minor
---

`AGENTS.md` now sends prose to pstack's `unslop` skill, the agent's replies included, and docs, PR descriptions, and commit messages to `technical-writing`. The rule copies the routing line from pstack's `poteto-mode`. Both skills stay user-invoked, so the agent reads them from the skills folder instead of calling them. Rerun setup to get the new `AGENTS.md`.
