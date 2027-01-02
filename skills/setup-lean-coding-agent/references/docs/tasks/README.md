# Tasks

This folder tracks the project's open work. Each task has one file that says what is needed and why. [BOARD.md](BOARD.md) shows where each open task stands and which tasks were finished last. The plan in `.agents/plans/` says how to do the work.

## Name a task

Name the file `TASK-NNN-<TYPE>-<kebab-case-name>.md`, for example `TASK-012-FIX-retry-failed-webhooks.md`.

- Set `<TYPE>` from the `type` in the task file: `FEAT` for `feature`, `FIX` for `bug`, `REFACTOR` for `refactor`, and `CHORE` for `chore`. If the `type` changes, rename the file, update every link to it, and change the type on its board line.
- Take the highest number in this folder and `done/`, and add one. Start at `TASK-001`.
- Never reuse or change the number of a task on the main branch.
- If two branches add the same number, renumber the task on the branch that merges second. Update every reference to it on that branch.
- Refer to a task by its ID in chat, plans, branches, and commits, for example `Refs: TASK-012` in a commit footer.

## Keep the board

Every open task has exactly one line on the board, in the section that matches its state. The line shows the task's `<TYPE>` before its title:

```markdown
- [TASK-012](TASK-012-FIX-retry-failed-webhooks.md) `FIX` Retry failed webhooks
```

- **In progress** holds tasks that someone is implementing.
- **To do** holds tasks that the user has decided to do and nobody has started.
- **Backlog** holds ideas and tasks that the user has not decided to do yet. Add new tasks here unless the user says otherwise.
- **Done** holds the 10 tasks finished most recently, newest first. Older tasks keep their file in `done/` but have no line on the board.

In the other sections, put the most important task first.

Only the board records state and priority. Don't repeat them in the task file.

## Work on a task

1. To add a task, create its file from the template and add its line to the board.
2. Before you start a task, check `blocked_by`. A task in `done/` no longer blocks others.
3. When implementation starts, move the task's line to **In progress**.
4. When every "Done when" item is verified, check the items off and move the file to `done/`. Create `done/` if it is missing. Move the task's line to the top of **Done**, and change its link to `done/TASK-NNN-<TYPE>-<kebab-case-name>.md`. If **Done** then has more than 10 lines, remove the oldest. Include these edits in the same change as the work.
5. If the user drops a task, write "Dropped" and the reason under Notes, remove the line from the board, and move the file to `done/`. Then ask the user what to do with the tasks it blocked.

## Template

Set `type` to `feature`, `bug`, `refactor`, or `chore`. Set `blocked_by` to the IDs of the tasks that must finish first, for example `[TASK-009]`.

```markdown
---
type: feature
blocked_by: []
---

# TASK-NNN: <what changes, in a few words>

## Why

<The problem, who it affects, and the evidence.>

## Done when

- [ ] <Result that someone can check.>

## Notes

<Links, constraints, and open questions, or "None".>
```
