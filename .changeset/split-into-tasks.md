---
"lean-coding-agent": minor
---

The new `split-into-tasks` skill splits work that is too big for one plan, such as a project idea or a spec, into tasks in `docs/tasks/`. It interviews you about the goal, the scope, and the decisions that several tasks share. After you approve the list, it writes the task files and board lines. You then run one workflow per task. `plan` now stops and suggests this skill when one plan cannot hold a request. Setup installs the skill. Its interview needs `grill-with-docs-fork` and `domain-modeling-fork`, which you select in the Skills CLI installer.
