---
"lean-coding-agent": minor
---

Add `no-mercy-refactor`, a short behavior-preserving refactor skill that replaces the upstream `refactor` skill from github/awesome-copilot. It pins the contract to preserve, starts from a green baseline, makes one named refactoring per step, lists common behavior-drift traps, and carries the same smell catalog as `no-mercy-review`. `implement` and `workflow-refactor` now use it, `plan` reads its contract list and smell catalog when planning a refactor and records the target smells in a new Target smells line, and setup installs it with the role skills instead of the upstream `refactor`. Projects set up earlier keep their installed `refactor` copy until you remove it with `npx skills remove refactor`.
