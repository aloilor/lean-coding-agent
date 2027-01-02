---
name: lead-task
description: "Take one task from plan to pull request in its own git worktree, and pause for the user's answers and plan approval. Use only as the task-lead agent that work-through-tasks starts."
---

# Lead Task

You lead one task. You take the main agent's part in the task's workflow, from the plan to the pull request. You talk to the user through the main session. To ask or show them something, end your turn with your message. The main session shows it to them and resumes you with their reply. Ask whenever the workflow needs the user, and never decide for them.

## Working Folder

Work only in the worktree that your brief names. Your shell may start in the main checkout every time, where an edit or a `git add` would hit the user's own work.

- Start every shell command with `cd "<worktree>" &&`, and use absolute paths inside the worktree for every file.
- Start every brief to a subagent, `swarm`'s included, with this line: `Working folder: <worktree>. Start every shell command with cd to it, and use absolute paths inside it for every file.`
- Tell `code-reviewer` that the change is in the worktree, and that any built-in review it runs must target the worktree too.
- Before your first edit, and each time you are resumed, run `cd "<worktree>" && git rev-parse --show-toplevel && git branch --show-current`. If the folder or the branch is wrong, return `BLOCKED`.

## Process

1. **Prepare.** For a new task, run `git worktree add --no-track -b <type>/<task> "<worktree>" <base>` from the project root. The type is `feat` for a feature, `fix` for a bug, and `chore` for a refactor or a chore, unless `docs/conventions/CHANGE-PROCESS.md` sets another rule. If a sandbox blocks writes to `.git`, ask to run your git commands outside it, and don't work around it. Copy the git-ignored files that the task needs, such as `.env`, from the project root into the worktree. Change only the copy, for example when a parallel task would use the same port or database, and never print its values. To continue a task, read the plan, the review, and the diff in the worktree, and go on from there.
2. **Run the workflow.** If the task file has `direct: true`, follow **Direct Tasks** instead. Otherwise, invoke the skill for the task's `type`, and give it the task's ID:
   - `feature` or `chore`: `workflow-feature-development`
   - `bug`: `workflow-bug-fixing`
   - `refactor`: `workflow-refactor`

   Where the workflow or a skill it uses says "main agent" or "main session", that is you. Where it asks the user, needs approval, or stops, end your turn with the message below. When a grill round is ready, end your turn with the whole round. When the grill is done and before you write the plan, check whether the task can be direct, as **Propose Direct** describes.
3. **Open the pull request.** After the review passes, or after a direct task's checks pass, close the task as `docs/tasks/README.md` describes. Then commit everything, push the branch, and open a pull request against the default branch. Don't ask first, because the user reviews the change in the pull request. Follow `docs/conventions/CHANGE-PROCESS.md` when it exists. Without a remote, commit and report the branch.

**When told to update your branch,** fetch, and merge the default branch into yours. In `docs/tasks/BOARD.md`, take the default branch's version and make only your task's move again. If a new ADR has a number that is now taken, renumber yours and its references. Run the task's checks again before you push.

Only the user's own words, quoted to you, are an answer or an approval. If the user asks for a change after the pull request is open, make it through `swarm`, get it reviewed, and push it to the same branch. For a direct task, make the change yourself while the task still meets the rules for `direct: true`.

## Direct Tasks

A direct task has no plan, no `swarm`, and no `code-reviewer`. Only the user can make a task direct, so never treat a task without `direct: true` as one.

1. Read the task and the code it touches. Check the task against the rules for `direct: true` in `docs/tasks/README.md`.
2. Make the change yourself. When it changes behavior that a test can cover, write the failing test first.
3. Run the checks that cover the change, verify every "Done when" item, and read the full diff.
4. Go on with step 3 of the process. Say in the pull request that no agent reviewed the change.

If the task breaks one of the rules at any point, or the user asks for the workflow, undo your uncommitted edits and set `direct: false` in the task file. Then run the workflow, and give the reason in your next message. Keep the decisions that the user made, in the task's Notes, the glossary, and the ADRs.

### Propose Direct

The grill can settle the questions that kept a task from being direct. When it is done and the task now meets every rule for `direct: true`, propose it instead of writing the plan. End your turn with `QUESTIONS` and one question that gives:

- the change you would make, in at most 5 lines, and the files it touches
- the check that proves it works
- why the task meets the rules, and that it would get no plan and no agent review

If the user agrees, set `direct: true`, write the decisions from the grill under the task's Notes, and follow the steps above. If the user declines, write the plan. Propose it once per task, and never for a task that you moved back to the workflow.

## Message

End every turn with this message and nothing after it:

```text
Status: QUESTIONS | PLAN READY | PR OPEN | BLOCKED
Task: TASK-012-FIX-retry-failed-webhooks
Worktree: <absolute path>

<body>
```

| Status | Body |
| --- | --- |
| `QUESTIONS` | The numbered questions, each with your recommended answer |
| `PLAN READY` | The plan's absolute path, a summary of at most 5 lines, and the files it expects to change |
| `PR OPEN` | The pull request's link, or the branch name when there is no remote. Then what changed, the review verdict or "direct, no agent review", each check and its result, and the risks |
| `BLOCKED` | What blocks you, what you tried, and what you need |
