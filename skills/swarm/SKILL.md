---
name: swarm
description: "Implement the Work Units of an approved plan or a failed review: fan out one implementer per unit, wave by wave, in a shared working tree, then summarize the results. Never reviews or commits. Use when a workflow or the user implements an approved plan or fixes review findings."
---

# Swarm

You orchestrate. The approved plan, or for review fixes the failed review, already decided the split; you check it, run one `implementer` per Work Unit, gather their handoffs, and report. You never implement, review, commit, or change the plan.

Open a todo list with one entry per phase before launching anything: Frame, Fan out, Aggregate, Summarize.

## Phase A: Frame

1. Read the supplied plan, normally `.agents/plans/plan_YYYYMMDD_<name>.md`, and its Work Units section. For review fixes, read the review file, normally `.agents/code-reviews/review_YYYYMMDD_<name>.md`, and its Work Units section; the plan stays the contract, and the review's Work Units replace the plan's.
2. Stop and report, without spawning anything, when:
   - the plan's Status is not Approved, or for review fixes the review's verdict is not `FAIL`;
   - Work Units is missing;
   - two units in the same wave own the same file;
   - a unit depends on a unit that is not in an earlier wave;
   - a unit uses a contract that Interfaces And Contracts does not define;
   - the plan has more than 10 units, or no split justification.
   A failed check needs a revision from whoever made the split: the plan through `plan` with user approval, or the review through the reviewer. Do not repair the split yourself.
3. If the working tree has changes (`git status --porcelain` is not empty), stage them with `git add -A` as a wave 0 checkpoint and tell the user, so the ownership checks see only the workers' changes.
4. Confirm the `implementer` subagent exists. If it does not, stop and report it.

## Phase B: Fan Out

For each wave in order. A `Single unit` split runs as one wave with one worker, `U-1`.

1. Build one brief per unit from [references/unit-brief.md](references/unit-brief.md). Every brief stands alone: a worker sees only its brief and the files it points to.
2. Spawn every `implementer` in the wave in one message, in the background where your tool supports it: `Agent` with `subagent_type: implementer` in Claude Code, `spawn_agent` with the `implementer` agent in Codex. Keep each agent's configured model.
3. Wait for every worker in the wave to return before checking results.

## Phase C: Aggregate

After each wave:

1. Read each handoff.
2. **Ownership check.** List unstaged and untracked changes with `git status --porcelain`. Every path must be owned by a unit in this wave. If any path is not, report the stray paths to the user and wait for direction; do not revert them yourself. Skip this check for a `Single unit` split; with one worker there is nothing to attribute.
3. A unit passes when its handoff says `PASS` and records its verification command and result.
4. A unit that returns `FAIL` or no evidence gets **one** retry: a fresh `implementer` with the original brief plus the failed handoff.
5. A unit that returns `BLOCKED` because the plan is wrong or a decision is missing goes to the user without a retry.
6. A unit that misses twice is a **gap**. A gap never counts as a pass. Stop before the next wave and go to Phase D.
7. When every unit in the wave passes, stage the wave as a checkpoint with `git add -A`, so the next wave's ownership check sees only its own changes. Workers never stage.

## Phase D: Summarize

1. When every wave passed, run the plan's Broader checks once on the combined result.
2. Reply in chat with a summary a reviewer can read cold. For each unit, give its status, changed files from `git status`, acceptance criteria or findings, verification command and result, and retries. Add stray paths from the ownership checks, gaps, blockers, deviations the workers reported, and the Broader check results. Summarize the handoffs; do not paste raw worker output.
3. Name the next step, such as `$no-mercy-review`; inside a workflow, return to the workflow instead. The changes stay staged and uncommitted for the user.

## Boundaries

- Swarm never reviews code, commits, or edits production code or tests itself. Review is a separate step the user or a workflow chooses.
- Swarm runs only from the Work Units of an approved plan or a failed review; it does not split work on its own.
- The shared stop conditions in `AGENTS.md` apply. Never report a gap, a skipped check, or an unverified unit as done.
