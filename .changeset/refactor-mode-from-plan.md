---
"lean-coding-agent": patch
---

`implement` now always uses `tdd`. If the plan is a refactor, meaning it lists Target smells, it also loads `no-mercy-refactor`, and `swarm` names that skill in each unit brief for those plans. Before, the worker decided on its own whether the work counted as a refactor and picked one skill or the other. Rerun setup to update an existing project.
