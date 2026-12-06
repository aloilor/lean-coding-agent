---
"lean-coding-agent": minor
---

`AGENTS.md` now sends prose to `unslop-fork`, the agent's replies included, and docs, PR descriptions, and commit messages to `technical-writing-fork`. A new **Writing the reply** section holds the core reply rules, so the reply follows them even before the skill loads. Both rules copy pstack's `poteto-mode`. The two skills are forks of pstack's `unslop` and `technical-writing` with only their names and invocation policy changed, so the agent can invoke them itself. Setup installs the forks in place of pstack's originals. Rerun setup to get them and the new `AGENTS.md`. Setup leaves earlier `unslop` and `technical-writing` installs in place. Remove them with `npx skills remove` if you want.
