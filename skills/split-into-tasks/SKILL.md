---
name: split-into-tasks
description: "Split work that is too big for one plan into an ordered list of tasks in docs/tasks/, each built with its own workflow run. Use when the user wants to break down a project idea, a spec, or a large feature, or agrees to split a request that `plan` found too big."
---

# Split Into Tasks

Agree on the split with the user, then write it to the task tracker. Never plan or build a task here.

## Process

1. **Read.** Read the request, what it points to, the code it touches, and the open tasks in `docs/tasks/`.
2. **Check the size.** The work is one task when no part of it is worth shipping alone and one plan of at most 10 Work Units can hold it. If so, say why, name the workflow that fits, and stop without writing files.
3. **Find the tracker.** If `docs/tasks/README.md` is missing, tell the user to run `setup-lean-coding-agent`, and stop.
4. **Interview.** Load and follow the `grill-with-docs-fork` skill. If it is unavailable, report the missing skill and stop. Ask only about the goal, what is in and out of this version, and decisions that several tasks share, such as the stack, the data model, or an external service. Leave a question about one task to that task's plan.
5. **Agree.** Split the work as **What makes a good task** describes. Show a numbered list with each task's type, result, and blockers. Propose `direct: true` for each task that meets the rules for it in `docs/tasks/README.md`. Then show the ideas left out of this version. Ask what to merge, split, reorder, or cut, and which left-out ideas to keep. Repeat until the user approves the list.
6. **Write.** Follow `docs/tasks/README.md` to create the task files and their board lines. Put the approved tasks in **To do** in the agreed order, below the tasks already there unless the user says otherwise. Put the left-out ideas that the user keeps in **Backlog**.
7. **Report.** List the new task IDs and the command that starts the first one, such as `workflow-feature-development TASK-001`. A direct task needs no workflow, so its command is a plain request such as `Do TASK-001`. Then stop.

## What makes a good task

- **Someone can try it.** It delivers a result the user can see, through every layer it needs. "Save a listing and see its price" is a task. "Create the database" is not, because it belongs to the first task that needs it.
- **It fits one plan.** The user can review the plan in one sitting, and the plan needs well under 10 Work Units.
- **It is worth a workflow run.** Each task costs the user a plan approval and a review, or only a review when it is direct. Merge pieces that are only useful together.
- **It leaves the project working.** Nothing stays broken until a later task.

Put each task after the tasks that block it. Among the rest, put the riskiest first. When the whole idea depends on an unknown, such as whether an API offers the data, look it up before you split. If only running code can answer it, make that the first task and keep it small.

When a step only restructures code so that later tasks fit, make it a `refactor` task.

## What to write in a task

Each task is planned later, in a session that has not seen this conversation. Its file must make sense alone.

- Keep "Done when" to two or three results that someone can check. The plan owns the details.
- Under Notes, link the ADRs the task relies on. Repeat any other shared decision there in every task that needs it.
- When the request is an existing task, keep its ID for the first part and narrow its file to that part. Check the tasks that it blocked, and point their `blocked_by` at the parts they need. On the board, move each of them below the tasks that now block it.
