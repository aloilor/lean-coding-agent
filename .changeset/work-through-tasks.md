---
"lean-coding-agent": minor
---

The new `work-through-tasks` skill runs the ready tasks in `docs/tasks/` in parallel from one session. Say "go through the work queue", and it starts one `task-lead` subagent for each unblocked task under **To do**, up to ten at a time. Each one plans, builds, and reviews its task in its own git worktree under `.worktrees/`. You answer questions and approve plans in any order, and each task lead then opens a pull request for you to review and merge.

Setup installs `work-through-tasks`, `lead-task`, and the `task-lead` subagent, and adds `.worktrees/` to `.gitignore`. Choose the subagent's model during setup, or with `--task-lead-model` for Codex and `--claude-task-lead-model` for Claude Code. The defaults are `gpt-6.2-sol` and `opus`, both at `medium` effort. To update an existing project, update your skills and rerun setup. Setup overwrites a custom agent named `task-lead`, so rename yours first.

The agent can now invoke the three workflow skills itself, because `task-lead` has to start them. Their descriptions say to use them only when asked by name. Starting a workflow yourself works as before.

`AGENTS.md` now also sends the agent to `CHANGE-PROCESS.md` for branches.
