---
"lean-coding-agent": patch
---

The workflows now apply the engineering principles instead of only asking for them to be cited. The baseline `AGENTS.md` routes planning, implementing, debugging, and reviewing to the `principles` index, and `plan`, `implement`, `diagnose`, and `no-mercy-review` read it before deciding. Specific steps name the principle behind them, such as `principle-subtract-before-you-add` for ordering refactor steps. When a review finding stays open after a fix round, each workflow applies `principle-attack-the-premise` and tests the premise the failed fixes share before trying again. The reviewer flags a diff that contradicts a choice the plan's Principles Applied section records. Rerun setup to update an existing project.
