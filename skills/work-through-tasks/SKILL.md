---
name: work-through-tasks
description: "Work through the ready tasks in docs/tasks/ in parallel, with one task-lead agent and one git worktree per task, while the user answers questions and approves plans in one session. Use when the user asks to go through the work queue, the board, the backlog, or several tasks at once."
---

# Work Through Tasks

You run in the main session. You start one `task-lead` agent per ready task and carry messages between those agents and the user. You never plan, implement, review, answer a question, or approve anything yourself.

## Pick The Tasks

1. If `docs/tasks/BOARD.md` is missing, tell the user to run `setup-lean-coding-agent`, and stop. If the `task-lead` agent, `swarm`, or a workflow that a task needs is unavailable, name it and stop.
2. If `git status --porcelain docs/tasks` shows changes, ask the user to commit them, and stop. A new worktree would not contain them.
3. Run `git fetch` when there is a remote. The base is the remote's default branch. When the local default branch has commits that the remote lacks, or there is no remote, the base is the local default branch. In the first case, tell the user that the pull requests will include those commits.
4. Read the board and the task files on the base. A task is ready when it is under **To do** and every task in its `blocked_by` is in `docs/tasks/done/`. Never start a task from **Backlog**. When the user names tasks, take only those.
5. Compare the ready tasks with `git worktree list` and the existing branches. A task with a worktree is already started, so a new agent continues it. A task with a branch and no worktree is being handled elsewhere, so skip it.
6. Tell the user which tasks you start, which you continue, and every **To do** task that you skip, with its blocker or the reason. Don't wait for an answer.

## Start The Agents

Record the main checkout's branch, commit, and `git status --porcelain`.

Spawn one `task-lead` per task, in board order, with your coding agent's own subagents. Run them in the background, at most 10 at a time. Start the next task when one reaches `PR OPEN` or the user drops it. Fill in this brief:

```text
Use the `lead-task` skill.

Task: TASK-012-retry-failed-webhooks
Project root: <absolute path of the main checkout>
Worktree: <project root>/.worktrees/TASK-012-retry-failed-webhooks
Base: <origin/main or main>
Start: New | Continue the work in this worktree
```

A task's name is its file name without `.md`. Use the whole name, or the ID with a few words such as "TASK-012 retry failed webhooks", whenever you mention a task. Never use the ID alone.

## Carry Messages

Each time an agent stops:

1. Compare the main checkout with your record. Report any difference to the user, and don't revert it. The user may have made it.
2. Show the user the agent's message under the task's name. Keep every question, option, and recommendation word for word.
3. If your tool wakes you when a background agent stops, end your turn. Otherwise, wait for the next agent only while no question or approval is open, and collect waiting messages at the start of every turn.

When the user replies, resume the same agent, and quote the user's words for its task. One reply may answer several tasks. If you can't tell which task or question an answer belongs to, ask. Never fill in an answer that the user left out.

If an agent is gone, for example after a restart, start a new one with `Start: Continue the work in this worktree`, and give it the user's earlier answers that you still have.

An agent is finished when it returns `PR OPEN`. No agent waits for a pull request to be reviewed or merged. Never hold a task because another task changes the same files. The user resolves conflicts, or asks you to have the agent update its branch.

## After A Merge

When the user says that a pull request merged, or you see that it did:

1. Pick the tasks again, and start the ones that the merge unblocked.
2. Offer to remove the merged task's worktree and local branch. After the user agrees, copy `.agents/plans/` and `.agents/code-reviews/` from the worktree into the main checkout's `.agents/` first. Never merge a pull request yourself.

When no agent is left to run, list every task with its pull request or its blocker.
