---
"lean-coding-agent": major
---

Remove `workflow-review`. It only spawned `code-reviewer` and recorded a review pass, which running `code-review` directly already does. For a review in its own context, ask the agent to spawn `code-reviewer`.

BREAKING CHANGE: the `workflow-review` skill is removed. To migrate, run `npx skills remove workflow-review`.
