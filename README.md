# Lean Coding Agent

<img src="docs/assets/demo.gif" width="860" alt="Demo: work-through-tasks runs ten tasks from a board at once. One command starts a lead agent for each task. Each lead writes a plan and you approve it. Subagents then build the pieces of each plan in parallel. Every change is reviewed, and one that fails is fixed and reviewed again. Each lead opens a pull request, you merge them, and all ten tasks move to Done.">

[![CI](https://github.com/aloilor/lean-coding-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/aloilor/lean-coding-agent/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/aloilor/lean-coding-agent)](https://github.com/aloilor/lean-coding-agent/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Works with Codex and Claude Code](https://img.shields.io/badge/works%20with-Codex%20%7C%20Claude%20Code-555)](#quick-start)

Popular coding agent frameworks can be slow and token-hungry. Huge ceremony fills the context on every request, and even a one-line fix goes through a full plan-and-review loop. In my experience, newer models don't need that much handholding and that many guardrails. Without a framework, agents tend to skip planning entirely. Lean Coding Agent gives Codex and Claude Code a loop that **plans, implements test-first, and reviews independently**. The loop runs only when you ask for it. You plan together with the agent in the main session, and a separate subagent handles each later step in its own context. Predefined workflows set the loop and its stop conditions without scripting every move. Each subagent loads a skill of at most 145 lines that you can also run on its own. [`define-conventions`](skills/define-conventions/SKILL.md) captures your project's rules. Rules follow progressive disclosure. Instead of piling everything into `AGENTS.md`, agents load each convention file by topic only when a task needs it. The always-loaded baseline stays under 800 words, and each workflow under 450.

- **Workflows.** The feature, bug-fix, and refactor workflows follow a simple loop. You approve a plan, then `swarm` runs one implementer per Work Unit in parallel, and a reviewer checks the result. Review findings go back through `swarm` until the review passes. Implementation follows test-driven development, one behavior at a time. If the same problem survives three fix attempts, the loop stops and reports back. Planning and code review can also run on their own.
- **Subagents.** When you start a workflow yourself, planning runs in your main session, so the agent can question you directly. Every later step runs in a subagent with its own context: bug diagnostician, implementer, or code reviewer. Each of these is a thin definition that loads its [skill](#plan-diagnose-implement-and-review), so you can also run any step yourself without a workflow. A fourth subagent, the explorer, looks up facts and explains code. A fifth, the task lead, takes one task to a pull request when you [work through several tasks at once](#work-through-the-board).
- **Project conventions.** The [`define-conventions`](skills/define-conventions/SKILL.md) skill scans your repository, asks about rules the code doesn't show, and writes them to `docs/conventions/` as separate files for coding standards, testing, change process, and deployment. Agents load only the files the current task needs, so a testing change reads `TESTING.md` and nothing about deployments. It's the main way to give the workflows your project's context.

Normal requests are handled directly. To use a workflow, start it by name.

I wanted short instructions, few additional tools to learn, and no mandatory workflow for small requests. For larger changes, I wanted a simple loop: plan, implement, review. I explain the design choices in [I built lean coding agent workflows because popular frameworks are bloated token sinks](https://aloilor.github.io/lean-coding-agent/).

## Why not just…?

- **…write a longer `CLAUDE.md` or `AGENTS.md`?** Every word in it is loaded for every request, including typo fixes. Here the always-loaded part stays small, project conventions load per topic only when a task needs them, and workflow instructions load only when you name a workflow.
- **…use a bigger skill or agent framework?** Many are bloated with handholding and guardrails that newer models no longer need, and all that instruction costs tokens on every request. Here the guidance lives where it matters: a precise plan you approve for each task, plus a short loop with clear stop conditions, instead of pages of generic rules. Nothing is mandatory. Small requests run directly, and you choose when to pay for planning and review.
- **…let a single agent plan, build, and check its own work?** An agent reviewing its own context tends to approve itself. Here the reviewer is a separate subagent with fresh context, and the loop stops and reports back instead of retrying forever.
- **…use the strongest model for everything?** It costs more without improving well-specified execution. The implementer works against an approved plan and tests, so it runs at low effort, and a cheap model looks up facts. See [Model defaults](#model-defaults).

## Quick start

You need Node.js, npm, and a project opened in Codex or Claude Code.

1. Install the skills from your project directory:

   ```sh
   npx skills@latest add aloilor/lean-coding-agent
   ```

   In the installer, select Codex, Claude Code, or both, then select `setup-lean-coding-agent` and any other skills you want.

2. Commit or stash your work, ideally on a fresh branch, so `git diff` shows exactly what setup changes and `git checkout .` undoes it. If your project already has an `AGENTS.md` or `CLAUDE.md`, read [what setup changes](#what-setup-changes) first.

3. Run setup in your project: `/setup-lean-coding-agent` in Claude Code, or `$setup-lean-coding-agent` in Codex.

   Setup asks which coding agents to configure and which model each subagent should use, then offers to capture your project's conventions.

4. Work as usual. When you want the full loop, start a workflow by name with your request, for example in Claude Code:

   ```text
   /workflow-feature-development Add CSV export to the orders page
   ```

   In Codex, use `$workflow-feature-development` instead.

## What setup changes

Setup only writes inside your project, and every change shows up in `git status`. It doesn't touch your source code.

> [!IMPORTANT]
> Setup replaces `AGENTS.md` and `CLAUDE.md` on every run. If you already have content in them, move shared project rules to `docs/conventions/` and private notes to `AGENTS.override.md` first. Setup never overwrites those files.

<details>
<summary>Full list of changes</summary>

| Change | Details |
| --- | --- |
| Replaced on every run | `AGENTS.md` and `CLAUDE.md`. `AGENTS.md` is the active baseline, and `CLAUDE.md` points Claude Code to it. |
| Refreshed on every run | The five bundled subagents in `.codex/agents/` or `.claude/agents/`, the bundled skill overrides, the `plan`, `diagnose`, `implement`, `no-mercy-review`, and `no-mercy-refactor` skills the subagents load, the `principles` index, the `unslop-fork` and `technical-writing-fork` skills, the `split-into-tasks`, `work-through-tasks`, and `lead-task` skills, and the upstream skills below. Your own agents and override index entries are preserved. |
| Created when missing | `AGENTS.override.md`, `.agents/skill-overrides/`, `docs/incidents/README.md`, `docs/tasks/README.md`, `docs/tasks/BOARD.md`, and, for Codex, `.codex/config.toml` with multi-agent defaults and a status line, and, for Claude Code, a status line in `.claude/statusline.mjs` registered in `.claude/settings.json` unless that file already sets one, plus per-model `autoCompactWindow` limits for models without one and `permissions.deny` entries for the `Artifact` and `PowerShell` tools when they are not already denied. `Artifact` is denied because coding sessions do not need claude.ai artifacts and its tool and skill definitions consume context. `PowerShell` is denied so Claude Code on Windows runs every shell command through Bash (POSIX), keeping commands and scripts consistent across platforms. |
| Added to `.gitignore` | Local files, agent task and report directories, and `.worktrees/`. |
| Installed | The `plan`, `diagnose`, `implement`, `no-mercy-review`, and `no-mercy-refactor` skills the subagents load, the [`principles`](#engineering-principles) index, the [writing](#writing) skills, the [`split-into-tasks`, `work-through-tasks`, and `lead-task`](#track-tasks) skills, and the [upstream skills](#upstream-skills-installed-by-setup) from third-party repositories. |

</details>

`docs/conventions/` is written by [`define-conventions`](skills/define-conventions/SKILL.md), not by setup. Commit the tasks and the board in `docs/tasks/` so everyone shares them. Incident reports in `docs/incidents/` can be committed. Plans and code reviews are git-ignored by default.

## Track tasks

Setup creates `docs/tasks/`, a task tracker made of Markdown files. Each task is one file with an ID and a type in its name, such as `TASK-012-FIX-retry-failed-webhooks.md`, and records why the work matters, when it is done, and what blocks it. `docs/tasks/BOARD.md` lists tasks under **In progress**, **To do**, **Backlog**, and **Done**. The files of finished tasks move to `docs/tasks/done/`, and the board keeps the 10 most recent.

Ask your agent to add a task, or start a workflow from one:

```text
/workflow-feature-development TASK-012
```

The workflow closes the task when the work passes review. The [tasks README](skills/setup-lean-coding-agent/references/docs/tasks/README.md) has the naming rules and the template.

A small task doesn't need a workflow. Set `direct: true` in its file, and one agent makes the change and runs the checks, with no plan to approve and no agent review. Your own review is the only one, so mark only changes that you can read in a few minutes. The [tasks README](skills/setup-lean-coding-agent/references/docs/tasks/README.md#mark-a-small-task-as-direct) lists the rules. For small work that you want now, skip the board and ask your agent.

When an idea is too big for one workflow run, split it first:

```text
/split-into-tasks Build an eBay price tracker
```

[`split-into-tasks`](skills/split-into-tasks/SKILL.md) interviews you about the goal, the scope, and the decisions that several tasks share. After you approve the list, it writes the tasks and stops, and you run one workflow per task. It also proposes which small tasks can be direct. If the work is only one task, it says so and writes nothing. `plan` suggests this skill when a request is too big for one plan. The interview uses `grill-with-docs-fork` and `domain-modeling-fork`, which setup does not install, so select them in the installer.

### Work through the board

To run several tasks at once, ask your agent to go through the board:

```text
/work-through-tasks
```

[`work-through-tasks`](skills/work-through-tasks/SKILL.md) starts one `task-lead` subagent for each task under **To do** that nothing blocks, up to ten at a time. Each one runs the workflow for its task in its own git worktree, such as `.worktrees/TASK-012-FIX-retry-failed-webhooks`. You stay in one session:

1. Answer the questions about each task, in any order. The other tasks keep going while one waits for you.
2. Approve each plan. Direct tasks don't have one. If your answers make a task small enough to be direct, its agent asks whether to skip the plan.
3. Review and merge the pull requests. Each task lead opens one after its change passes review, or after the checks pass for a direct task. No agent waits for your review. When you say that one merged, the tasks it unblocked start. If another pull request then has a conflict, resolve it yourself, or ask for its branch to be updated.

Commit your tasks first, because a new worktree contains only committed files. The skill needs the workflows, `swarm`, `grill-with-docs-fork`, and `domain-modeling-fork`, which you select in the installer. Ten tasks at once use about ten workflows' worth of tokens.

In Codex, the default sandbox can block git from creating a worktree, so approve that command when it asks to run outside the sandbox.

## Design choices

- **Short instructions.** Each workflow coordinates up to three subagents: diagnostician, implementer, and reviewer.
- **A shared baseline, adapted to each project.** The baseline combines shared engineering rules in [`AGENTS.md`](AGENTS.md) with predefined skills, workflows, and subagents. Separate files under `docs/conventions/` capture your project's coding standards, testing, deployment, and change process, loaded only when relevant. [`define-conventions`](skills/define-conventions/SKILL.md) scans your repository for evidence, then grills you on the rules it cannot show. [See why](docs/define-conventions-rationale.md).
- **Explicit workflow boundaries.** Bug repairs require an approved diagnosis, refactors stop if behavior would change, and reviews don't edit code. Workflows also stop if success would require weakening a test or expanding the approved scope.
- **Written task records.** Plans, reviews, and any requested incident reports preserve scope, decisions, and verification evidence across context compaction and sessions.
- **Models follow the work.** By default, setup uses a strong model at low or medium effort to diagnose, implement, review, and lead tasks. A cheaper model looks things up. See [Model defaults](#model-defaults).
- **Separate skill overrides.** [Overrides](#skill-overrides) add project guidance without editing installed skills, allowing those skills to receive upstream updates.

## Skills

### Setup and project context

- [`setup-lean-coding-agent`](skills/setup-lean-coding-agent/SKILL.md) installs the baseline into the current project.
- [`define-conventions`](skills/define-conventions/SKILL.md) creates or updates `docs/conventions/` by grilling you on the non-obvious rules your repository cannot show, including excellent code to imitate.
- [`grill-with-docs-fork`](skills/grill-with-docs-fork/SKILL.md) grills a plan or design while recording its glossary terms and ADRs. It runs the upstream [`grilling`](#upstream-skills-installed-by-setup) skill and `domain-modeling-fork`, and `plan` runs it.
- [`domain-modeling-fork`](skills/domain-modeling-fork/SKILL.md) sharpens project terminology and records `GLOSSARY.md` terms and ADRs in `docs/conventions/`.
- [`split-into-tasks`](skills/split-into-tasks/SKILL.md) splits work that is too big for one plan into [tasks](#track-tasks), each built with its own workflow run.
- [`work-through-tasks`](skills/work-through-tasks/SKILL.md) runs the ready tasks [in parallel](#work-through-the-board) and brings their questions, plans, and pull requests to you.
- [`lead-task`](skills/lead-task/SKILL.md) takes one task from plan to pull request. The `task-lead` subagent loads it, and you don't run it yourself.
- [`feature-specification`](skills/feature-specification/SKILL.md) writes a client-approvable feature spec from a fixed template.

### Change workflows

Name a workflow in your request to start it. Each workflow's description tells the agent to use it only when asked by name. The agent can still invoke one itself, because `task-lead` has to start the workflow for its task.

| Workflow | Use it for | Process | Guide |
| --- | --- | --- | --- |
| [`workflow-feature-development`](skills/workflow-feature-development/SKILL.md) | Changing externally observable behavior. | Approve a plan, implement test-first through `swarm`, then review and verify. | [Feature development](docs/workflows/feature-development.md) |
| [`workflow-bug-fixing`](skills/workflow-bug-fixing/SKILL.md) | Investigating and repairing a bug or regression. | Diagnose, approve the repair plan, fix test-first through `swarm`, then review and verify. | [Bug fixing](docs/workflows/bug-fixing.md) |
| [`workflow-refactor`](skills/workflow-refactor/SKILL.md) | Restructuring code while preserving behavior. | Approve a plan, establish a baseline and make small changes through `swarm`, then review and verify. Stops if behavior would change. | [Refactoring](docs/workflows/refactor.md) |

The [workflow guides](docs/workflows/README.md) include process diagrams. The linked skills remain the canonical instructions.

Each workflow leaves a written record of the agreed scope, decisions, and verification evidence:

| Record | Path |
| --- | --- |
| Approved plan | `.agents/plans/plan_YYYYMMDD_<name>.md` |
| Review, updated on each pass | `.agents/code-reviews/review_YYYYMMDD_<name>.md` |
| Incident report, only on request | `docs/incidents/incident_YYYYMMDD_<name>.md` |

Each skill below that writes a record bundles its template.

### Plan, diagnose, implement, and review

When you start a workflow, it runs `plan` and `swarm` in the main session, and each workflow subagent loads one of the other skills. You can also invoke one directly to run just that step in your main session, for example `/implement .agents/plans/plan_20261127_csv-export.md` (`$implement` in Codex). A direct run keeps the same approval gates and writes the same record, but it does not start the next step. For a review in its own context, ask the agent to spawn `code-reviewer`.

| Skill | Used by | Writes | Template |
| --- | --- | --- | --- |
| [`plan`](skills/plan/SKILL.md) | Main agent | Approved plan | [plan.md](skills/plan/references/plan.md) |
| [`swarm`](skills/swarm/SKILL.md) | Main agent | Summary in chat, no file | None |
| [`diagnose`](skills/diagnose/SKILL.md) | `bug-diagnostician` | Investigation, plus an incident draft on request | [incident-report.md](skills/diagnose/references/incident-report.md) |
| [`implement`](skills/implement/SKILL.md) | `implementer` | Short handoff in chat, no file | None |
| [`no-mercy-review`](skills/no-mercy-review/SKILL.md) | `code-reviewer` | One review file, updated on each pass | [review.md](skills/no-mercy-review/references/review.md) |

In Claude Code, `/plan` is also a built-in command, so the built-in may run instead of the project skill. To be sure you get the project skill, name it in your request, for example "use the `plan` skill". In Claude Code, `no-mercy-review` also runs the built-in `code-review` to hunt correctness bugs. Elsewhere, the reviewer does that hunt itself.

For behavior-preserving restructuring, `implement` loads [`no-mercy-refactor`](skills/no-mercy-refactor/SKILL.md): pin the behavior that must not change, start from passing tests, make one named refactoring per step, and fix only the smells the plan targets. Its smell catalog matches `no-mercy-review`'s word for word, and a test keeps the two in sync.

### Parallel implementation

- [`swarm`](skills/swarm/SKILL.md) implements every workflow's approved plan, and you can also run it directly. It runs one `implementer` per Work Unit in parallel, wave by wave, in a shared working tree. A plan with a single unit runs as one wave with one worker. With several units, each unit edits only its own files, and swarm checks file ownership after every wave. If the tree already has changes, swarm stages them first so the checks see only the workers' edits. It runs the plan's broader checks once and summarizes the results in chat. It never reviews or commits, and it leaves its changes staged. When a review fails, the reviewer groups the blocking findings into Work Units and swarm runs them the same way. Outside a workflow, run `no-mercy-review` afterwards if you want a review.

### Engineering and Git

- [`conventional-commit`](skills/conventional-commit/SKILL.md) creates Conventional Commits when asked to commit, and pushes when asked.
- [`maintain-changelog`](skills/maintain-changelog/SKILL.md) inspects Git history in any commit format and curates released or unreleased changes using Keep a Changelog and Semantic Versioning.

### Engineering principles

- [`principles`](skills/principles/SKILL.md) is an index of 13 engineering principles from [pstack](https://github.com/backnotprop/pstack), copied word for word from the Principles section of its `poteto-mode` skill. Each entry says when the principle applies. The agent then reads that principle's own skill in full before applying it. Setup installs the 13 `principle-*` skills from pstack unchanged. They are user-invoked, so they stay out of the agent's skill list until `principles` points to one. `AGENTS.md`, project conventions, and the approved plan win when a principle conflicts with them. `AGENTS.md` routes planning, implementing, debugging, and reviewing to the index, and the `plan`, `implement`, `diagnose`, and `no-mercy-review` skills read it before deciding. Those skills and `no-mercy-refactor` name the principle behind specific steps, for example `principle-subtract-before-you-add` for ordering refactor steps. Each workflow applies `principle-attack-the-premise` when a review finding stays open after a fix round. Plans, reviews, diagnoses, and implementer handoffs name each principle that shaped a decision, and the reviewer checks the diff against the choices the plan records.

### Writing

`AGENTS.md` routes the agent's prose to these two skills, and setup installs both. They are forks of pstack's `unslop` and `technical-writing` with only their skill names and invocation policy changed, so the agent can invoke them itself.

- [`unslop-fork`](skills/unslop-fork/SKILL.md) cuts AI tells from any writing. `AGENTS.md` sends all prose here, the agent's replies included.
- [`technical-writing-fork`](skills/technical-writing-fork/SKILL.md) writes or reviews docs, RFCs, READMEs, PR descriptions, and commit messages against a layered technical-writing standard. `AGENTS.md` sends docs, PR descriptions, and commit messages here.

### Upstream skills installed by setup

| Skill | Source | Use when |
| --- | --- | --- |
| [`eli5`](https://www.skills.sh/anthropics/claude-plugins-community/eli5) | [anthropics/claude-plugins-community](https://github.com/anthropics/claude-plugins-community) | Explain a topic in beginner-friendly terms using a visual HTML artifact. |
| [`grilling`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) | [mattpocock/skills](https://github.com/mattpocock/skills) | Get interviewed about a plan or decision, one round of questions at a time. The bundled [override](skills/skill-overrides/grilling.md) sends fact lookups to the `explorer` subagent. |
| [`grill-me`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) | [mattpocock/skills](https://github.com/mattpocock/skills) | Start `grilling` yourself for a plan or design that needs no project docs. |
| [`handoff`](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) | [mattpocock/skills](https://github.com/mattpocock/skills) | Pass ongoing work to another agent or session with a concise summary, next steps, and links to existing artifacts. |
| [`tdd`](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) | [mattpocock/skills](https://github.com/mattpocock/skills) | Build a feature or fix a bug test-first, one behavior slice at a time, using red-green-refactor. |
| [`skill-creator`](https://github.com/anthropics/skills/tree/main/skills/skill-creator) | [anthropics/skills](https://github.com/anthropics/skills) | Create, improve, and evaluate agent skills with structured test cases and benchmarks. |
| [`bro`](https://github.com/backnotprop/pstack/blob/main/skills/bro/SKILL.md) | [backnotprop/pstack](https://github.com/backnotprop/pstack) | Restate the agent's last message in plain language, without jargon. |
| [`how`](https://github.com/backnotprop/pstack/blob/main/skills/how/SKILL.md) | [backnotprop/pstack](https://github.com/backnotprop/pstack) | Explain how a part of the codebase works, or where new code should live, through the `explorer` subagent. |
| [`why`](https://github.com/backnotprop/pstack/blob/main/skills/why/SKILL.md) | [backnotprop/pstack](https://github.com/backnotprop/pstack) | Explain why code is built the way it is, citing the commits and PR discussions behind it. |
| [`teach`](https://github.com/backnotprop/pstack/blob/main/skills/teach/SKILL.md) | [backnotprop/pstack](https://github.com/backnotprop/pstack) | Get a plain, paced explanation of a change or subsystem, built from `how` and `why`. |
| [`principle-*`](https://github.com/backnotprop/pstack/tree/main/skills) (13 skills) | [backnotprop/pstack](https://github.com/backnotprop/pstack) | Read by the agent when [`principles`](skills/principles/SKILL.md) points to one: laziness-protocol, redesign-from-first-principles, attack-the-premise, subtract-before-you-add, minimize-reader-load, make-operations-idempotent, separate-before-serializing-shared-state, prove-it-works, fix-root-causes, sequence-verifiable-units, test-behavior-not-implementation, guard-the-context-window, and encode-lessons-in-structure. |

## Configuration

### Model defaults

The defaults use a strong model at low or medium effort, except for lookups, which use a cheap model. Planning runs in your main session and uses its model, except when `task-lead` plans a task for `work-through-tasks`. You can choose a different model for each subagent during setup, or pass options such as `--implementer-model` for Codex and `--claude-implementer-model` for Claude Code.

| Subagent | Role | Codex | Claude Code |
| --- | --- | --- | --- |
| `code-reviewer` | Independently reviews changes. | `gpt-6.2-sol`, `medium` | `opus`, `medium` |
| `task-lead` | Plans a task and directs the other subagents. | `gpt-6.2-sol`, `medium` | `opus`, `medium` |
| `bug-diagnostician` | Investigates bugs. | `gpt-6.2-sol`, `low` | `opus`, `low` |
| `implementer` | Carries out approved plans. | `gpt-6.2-sol`, `low` | `opus`, `low` |
| `explorer` | Looks up facts for `grilling` and explains code for `how`. | `gpt-6-luna`, `high` | `haiku`, `high` |

Each entry shows the model and its reasoning effort.

**Why low effort for the implementer.** By the time the implementer runs, the hard decisions are already made. You've approved a plan with acceptance criteria, the tests define what "done" means, and a separate reviewer checks the result. What's left is mostly careful execution, which a strong model handles at low effort. A cheaper model at high effort doesn't always cost less, because it can use more tokens. On [Artificial Analysis](https://artificialanalysis.ai/), Opus 5.6 at `low` costs about as much per task as Haiku 5.5 at `xhigh` and scores much higher. When the implementer gets stuck, the reviewer catches it, and the loop stops after three failed attempts rather than spending tokens in silence. If your codebase needs more judgment at implementation time, choose a stronger model for the implementer during setup.

**Why medium effort for the reviewer.** The reviewer checks a bounded change against an approved plan, so it doesn't need high effort. It runs one level above the implementer because it is the last check before you see the change.

### Skill overrides

Overrides add project guidance to an installed skill without changing the skill itself. Setup copies bundled overrides into `.agents/skill-overrides/` and maintains an `INDEX.md` there that maps skill names to their override files. Before using a skill, the agent checks this index and reads the matching `<skill-name>.md` file. If an override conflicts with the skill, the override takes precedence.

For example, the bundled [`tdd` override](skills/setup-lean-coding-agent/references/skill-overrides/tdd.md) applies the baseline's testing guidance whenever tests are planned, written, or reviewed. To add your own, create a matching Markdown file in `.agents/skill-overrides/` and link it from `INDEX.md`. Setup refreshes bundled override files while preserving your index entries.

To keep `domain-modeling-fork` documentation somewhere other than the default `docs/conventions/GLOSSARY.md` and `docs/conventions/adr/`, choose a folder during setup (`--docs-dir docs/domain`). Setup generates the matching override for you.

## Updating

Update project-installed skills from the project directory:

```sh
npx skills update -p
```

Run `npx skills check` to see whether updates are available. To add skills introduced since your last selection, rerun `npx skills@latest add aloilor/lean-coding-agent` and select them. Rerun setup when you want refreshed project guidance, overrides, or agent configuration. Remember that this replaces `AGENTS.md` and `CLAUDE.md`.

The Skills CLI owns skill installation, tracking, updates, and removal. See its [update documentation](https://github.com/vercel-labs/skills#skills-update) for scope options.

## Uninstalling

There's no uninstall command. To remove Lean Coding Agent from a project:

1. Run `npx skills remove` to remove the installed skills.
2. Delete the [files setup created](#what-setup-changes) and its `.gitignore` entries.

## Project status

Releases follow [Semantic Versioning](https://semver.org/), so breaking changes land only in major versions. See the [changelog](CHANGELOG.md).

The automated tests cover setup, not how agents behave once they're using the skills. The evaluation of `define-conventions` so far uses scripted answers instead of real interviews. Its [rationale](docs/define-conventions-rationale.md#limits-of-the-evidence) describes what hasn't been tested yet.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Acknowledgements

Lean Coding Agent builds on the work of others:

- [Matt Pocock's skills](https://github.com/mattpocock/skills) provided the original `grill-with-docs` and `domain-modeling` skills, forked as [`grill-with-docs-fork`](skills/grill-with-docs-fork/SKILL.md) and [`domain-modeling-fork`](skills/domain-modeling-fork/SKILL.md) with only their skill names, paths, and invocation policy changed. Setup also installs their `grilling`, `grill-me`, `handoff`, and `tdd` skills.
- [anthropics/skills](https://github.com/anthropics/skills) and [anthropics/claude-plugins-community](https://github.com/anthropics/claude-plugins-community) provide the `skill-creator` and `eli5` skills.
- [backnotprop/pstack](https://github.com/backnotprop/pstack) provides the `bro`, `how`, `why`, `teach`, and 13 `principle-*` skills installed by setup. Its `unslop` and `technical-writing` skills are forked as [`unslop-fork`](skills/unslop-fork/SKILL.md) and [`technical-writing-fork`](skills/technical-writing-fork/SKILL.md) with only their skill names and invocation policy changed. Its `poteto-mode` skill is the source of the Principles section copied into [`principles`](skills/principles/SKILL.md) and the prose routing line in `AGENTS.md`.
- [mattpocock/skills](https://github.com/mattpocock/skills) `code-review`, [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) `code-review-and-quality`, and [garrytan/gstack](https://github.com/garrytan/gstack) `review` contributed ideas adapted into [`no-mercy-review`](skills/no-mercy-review/SKILL.md): the compact smell list, the flip-a-condition test check, and re-reading each cited line before reporting.
- [mattpocock/skills](https://github.com/mattpocock/skills) `diagnosing-bugs` and the [backnotprop/pstack](https://github.com/backnotprop/pstack) bug-fix playbook contributed ideas adapted into [`diagnose`](skills/diagnose/SKILL.md): the red-capable feedback loop before any hypothesis, repro minimization, falsifiable hypotheses eliminated with runtime evidence, tagged debug logs, and the missing-seam finding.
- [Vercel's Skills CLI](https://github.com/vercel-labs/skills) handles installation, tracking, and updates.
- The research and writing cited in the [`define-conventions` rationale](docs/define-conventions-rationale.md), which shaped how conventions are captured.

## License

Available under the [MIT License](LICENSE).
