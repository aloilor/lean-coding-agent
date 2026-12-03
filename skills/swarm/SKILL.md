---
name: swarm
description: "Run an approved plan's Work Units in parallel: fan out one implementer per unit, wave by wave, in a shared working tree, then write one swarm report. Never reviews or commits. Use when the user invokes swarm on a plan with two or more Work Units."
disable-model-invocation: true
---

# Swarm

You orchestrate. The approved plan already decided the split; you check it, run one `implementer` per Work Unit, gather their handoffs, and report. You never implement, review, commit, or change the plan.

Open a todo list with one entry per phase before launching anything: Frame, Fan out, Aggregate, Report.

## Phase A: Frame

1. Read the supplied plan, normally `.agents/plans/plan_YYYYMMDD_<name>.md`, and its Work Units section.
2. Stop and report, without spawning anything, when:
   - the plan's Status is not Approved;
   - Work Units is missing, or is `Single unit` (tell the user to run `$implement` instead);
   - two units in the same wave own the same file;
   - a unit depends on a unit that is not in an earlier wave;
   - a unit uses a contract that Interfaces And Contracts does not define;
   - the plan has more than 10 units, or no split justification.
   A failed check needs a plan revision with user approval through `plan`; do not repair the split yourself.
3. Require a clean working tree (`git status --porcelain` is empty) so every change can be attributed to a unit. Otherwise stop and ask the user to commit or stash.
4. Confirm the `implementer` subagent exists. If it does not, stop and report it.

## Phase B: Fan Out

For each wave in order:

1. Build one brief per unit from [references/unit-brief.md](references/unit-brief.md). Every brief stands alone: a worker sees only its brief and the files it points to.
2. Spawn every `implementer` in the wave in one message, in the background where your tool supports it: `Agent` with `subagent_type: implementer` in Claude Code, `spawn_agent` with the `implementer` agent in Codex. Keep each agent's configured model.
3. Wait for every worker in the wave to return before checking results.

## Phase C: Aggregate

After each wave:

1. Read each handoff. Do not paste raw worker output into the chat or the report.
2. **Ownership check.** List unstaged and untracked changes with `git status --porcelain`. Every path must be owned by a unit in this wave, and each worker's changed files must be inside its own set.
3. A unit passes when its handoff says `PASS`, records its verification command and result, and the ownership check holds for it.
4. A unit that returns `FAIL`, returns no evidence, or touched files outside its set gets **one** retry: a fresh `implementer` with the original brief plus the failed handoff. Before retrying an ownership violation, report the stray paths to the user instead of reverting them yourself.
5. A unit that returns `BLOCKED` because the plan is wrong or a decision is missing goes to the user without a retry.
6. A unit that misses twice is a **gap**. A gap never counts as a pass. Stop before the next wave and go to Phase D.
7. When every unit in the wave passes, stage the wave as a checkpoint with `git add -A`, so the next wave's ownership check sees only its own changes. Workers never stage.

## Phase D: Report

1. When every wave passed, run the plan's Broader checks once on the combined result.
2. Read [references/swarm-report.md](references/swarm-report.md) and write `.agents/swarm-reports/swarm_YYYYMMDD_<name>.md`, using the plan's name.
3. Reply in chat with the report path, a one-line result per unit, gaps and blockers, the Broader check results, and the suggested next step, such as `$code-review`. The changes stay staged and uncommitted for the user.

## Boundaries

- Swarm never reviews code, commits, or edits production code or tests itself. Review is a separate step the user or a workflow chooses.
- Swarm runs only from an approved plan; it does not split work on its own.
- The shared stop conditions in `AGENTS.md` apply. Never report a gap, a skipped check, or an unverified unit as done.
