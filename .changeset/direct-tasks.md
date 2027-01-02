---
"lean-coding-agent": minor
---

Small tasks can now skip the workflow. Set `direct: true` in a task file, and `work-through-tasks` has one agent make the change, run the checks, and open the pull request, with no plan approval and no agent review. If the task turns out to be bigger, the agent switches to the normal workflow and tells you why. `split-into-tasks` proposes which tasks can be direct, and a task lead can propose it after you answer its planning questions. You decide each time. Tasks without the field work as before. Setup never overwrites an existing `docs/tasks/README.md`, so copy the new section "Mark a small task as direct" and the template's `direct` field into it to use direct tasks in a project that already has one.
