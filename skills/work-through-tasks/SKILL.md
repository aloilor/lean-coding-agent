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
6. Tell the user which tasks you start, which you continue, and every **To do** task that you skip, with its blocker or the reason. Mark each task whose file has `direct: true`, and say that it gets no plan approval and no agent review. Don't wait for an answer.

## Start The Agents

Spawn one `task-lead` per task, in board order, with your coding agent's own subagents. Run them in the background, at most 10 at a time. Start the next task when one reaches `PR OPEN` or the user drops it. Fill in this brief:

```text
Use the `lead-task` skill.

Task: TASK-012-FIX-retry-failed-webhooks
Project root: <absolute path of the main checkout>
Worktree: <project root>/.worktrees/TASK-012-FIX-retry-failed-webhooks
Base: <origin/main or main>
Start: New | Continue the work in this worktree
```

A task's name is its file name without `.md`. Use the whole name, or the ID with a few words such as "TASK-012 retry failed webhooks", whenever you mention a task. Never use the ID alone.

## Relay Messages

Each agent talks to the user through you. It stops when it needs the user or when its pull request is open, and its message starts with a status.

**When an agent stops,** show its message to the user under the task's name. Copy every question, option, and recommendation word for word.

- `QUESTIONS`, `PLAN READY`, or `BLOCKED`: the agent needs a reply from the user. Leave the other agents running.
- `PR OPEN`: the agent is finished. Don't wait for the pull request to be reviewed or merged.

**When the user replies,** resume the agent that asked, and quote the user's words.

- If the reply covers several tasks, send each agent only the part about its task.
- If you can't tell which task or question an answer belongs to, ask the user.
- If the user skipped a question, tell the agent that it is still open. Never answer it yourself.

**While agents are running,** keep the session free for the user to type.

- If your tool wakes you when an agent stops, end your turn.
- If it doesn't, end your turn only when the user owes a reply. Otherwise, wait for the next agent. At the start of each turn, check for agents that stopped in the meantime.

**If an agent is gone,** for example after a restart, start a new one with `Start: Continue the work in this worktree`. Include the user's earlier answers that you still have.

**If two tasks change the same files,** run both anyway. The user resolves the conflicts, or asks you to have an agent update its branch.

## After A Merge

When the user says that a pull request merged, or you see that it did:

1. Pick the tasks again, and start the ones that the merge unblocked.
2. Offer to remove the merged task's worktree and local branch. After the user agrees, copy `.agents/plans/` and `.agents/code-reviews/` from the worktree into the main checkout's `.agents/` first. Never merge a pull request yourself.

When no agent is left to run, list every task with its pull request or its blocker.
