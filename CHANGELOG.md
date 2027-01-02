# lean-coding-agent

## 7.4.0

### Minor Changes

- [`31af562`](https://github.com/aloilor/lean-coding-agent/commit/31af5621d8ca5d843425e4b202ccf4af33dfeda3) Thanks [@aloilor](https://github.com/aloilor)! - Small tasks can now skip the workflow. Set `direct: true` in a task file, and `work-through-tasks` has one agent make the change, run the checks, and open the pull request, with no plan approval and no agent review. If the task turns out to be bigger, the agent switches to the normal workflow and tells you why. `split-into-tasks` proposes which tasks can be direct, and a task lead can propose it after you answer its planning questions. You decide each time. Tasks without the field work as before. Setup never overwrites an existing `docs/tasks/README.md`, so copy the new section "Mark a small task as direct" and the template's `direct` field into it to use direct tasks in a project that already has one.

- [`f40c976`](https://github.com/aloilor/lean-coding-agent/commit/f40c976c2eae647042b67c2355641f0233b49a87) Thanks [@aloilor](https://github.com/aloilor)! - Task file names now include the type of work, for example `TASK-012-FIX-retry-failed-webhooks.md`. The types are `FEAT`, `FIX`, `REFACTOR`, and `CHORE`. The ID is still `TASK-012`, and existing tasks can keep their names. Setup never overwrites an existing `docs/tasks/README.md`, so copy the new naming rules into it to use them in a project that already has one.

### Patch Changes

- [`5d5e0d4`](https://github.com/aloilor/lean-coding-agent/commit/5d5e0d487a24f331370c1077995be668dccd682f) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` now tells the agent to propose a broader fix before it patches, when a local fix would work but leave the code it touches harder to maintain. If you keep the narrow fix, the agent implements it. Rerun setup to update an existing project.

- [`d32f486`](https://github.com/aloilor/lean-coding-agent/commit/d32f486f762b8d1c3e759feae897b7a0eff23027) Thanks [@aloilor](https://github.com/aloilor)! - `domain-modeling-fork` now tells the agent to qualify a generic noun, such as action or status, with the concept that owns it when the noun would mean two things in one context. For example, it uses **Message Action**, not **Action**. This comes from the upstream skill.

- [`30f8778`](https://github.com/aloilor/lean-coding-agent/commit/30f8778d705c41c6ae599db41934b272cde4bf80) Thanks [@aloilor](https://github.com/aloilor)! - Setup now works in projects that install skills as symlinks. Before, running the script through a symlinked `.claude/skills/` folder exited without doing anything, and setup replaced symlinked skills with copies. Setup now keeps each skill it installs in `.agents/skills/` and links to it from `.claude/skills/`. Rerun setup to replace the copies from earlier versions with symlinks. Local edits inside those copied skill folders are lost, as on every rerun.

- [`90023ad`](https://github.com/aloilor/lean-coding-agent/commit/90023ad89694ef5c627789d5955c9dcaa1ccc10d) Thanks [@aloilor](https://github.com/aloilor)! - Each task's line on `docs/tasks/BOARD.md` now shows its type before its title, for example `FIX`. Setup never overwrites an existing `docs/tasks/README.md`, so copy the new board rules into it to use them in a project that already has one.

## 7.3.0

### Minor Changes

- [#51](https://github.com/aloilor/lean-coding-agent/pull/51) [`fba3330`](https://github.com/aloilor/lean-coding-agent/commit/fba3330425fc493f72a8d4d70e89b9572bd4e8c1) Thanks [@aloilor](https://github.com/aloilor)! - The `implementer` and `bug-diagnostician` subagents now default to a stronger model at `low` effort. In Codex they use `gpt-6.2-sol` instead of `gpt-6-luna`, and in Claude Code they use `opus` instead of `haiku`. Their effort was `xhigh`. The `code-reviewer` subagent now runs at `medium` effort instead of `low` in both tools. On Artificial Analysis, Opus 5.6 at `low` costs about as much per task as Haiku 5.5 at `xhigh` and scores much higher. To update an existing project, update your skills and rerun setup. The new effort also applies if you choose another model for these subagents.

- [#51](https://github.com/aloilor/lean-coding-agent/pull/51) [`fba3330`](https://github.com/aloilor/lean-coding-agent/commit/fba3330425fc493f72a8d4d70e89b9572bd4e8c1) Thanks [@aloilor](https://github.com/aloilor)! - The new `work-through-tasks` skill runs the ready tasks in `docs/tasks/` in parallel from one session. Say "go through the work queue", and it starts one `task-lead` subagent for each unblocked task under **To do**, up to ten at a time. Each one plans, builds, and reviews its task in its own git worktree under `.worktrees/`. You answer questions and approve plans in any order, and each task lead then opens a pull request for you to review and merge.

  Setup installs `work-through-tasks`, `lead-task`, and the `task-lead` subagent, and adds `.worktrees/` to `.gitignore`. Choose the subagent's model during setup, or with `--task-lead-model` for Codex and `--claude-task-lead-model` for Claude Code. The defaults are `gpt-6.2-sol` and `opus`, both at `medium` effort. To update an existing project, update your skills and rerun setup. Setup overwrites a custom agent named `task-lead`, so rename yours first.

  The agent can now invoke the three workflow skills itself, because `task-lead` has to start them. Their descriptions say to use them only when asked by name. Starting a workflow yourself works as before.

  `AGENTS.md` now also sends the agent to `CHANGE-PROCESS.md` for branches.

## 7.2.0

### Minor Changes

- [#47](https://github.com/aloilor/lean-coding-agent/pull/47) [`98276b1`](https://github.com/aloilor/lean-coding-agent/commit/98276b17c499adfba3f1b04891e0afa72b27439b) Thanks [@aloilor](https://github.com/aloilor)! - Bring back the `explorer` subagent, which looks up facts for `grilling` and explains code for `how`. You can choose its model during setup, or with `--explorer-model` for Codex and `--claude-explorer-model` for Claude Code. The defaults stay `gpt-6-luna` in Codex and `haiku` in Claude Code, both at `high` effort. To update an existing project, rerun setup. Setup overwrites a custom agent named `explorer`, so rename yours first. `swarm` now spawns `implementer` by name, without separate instructions for each tool.

- [#50](https://github.com/aloilor/lean-coding-agent/pull/50) [`610ab50`](https://github.com/aloilor/lean-coding-agent/commit/610ab505d788ad94202e762b5b8888989c4efeb9) Thanks [@aloilor](https://github.com/aloilor)! - The new `split-into-tasks` skill splits work that is too big for one plan, such as a project idea or a spec, into tasks in `docs/tasks/`. It interviews you about the goal, the scope, and the decisions that several tasks share. After you approve the list, it writes the task files and board lines. You then run one workflow per task. `plan` now stops and suggests this skill when one plan cannot hold a request. Setup installs the skill. Its interview needs `grill-with-docs-fork` and `domain-modeling-fork`, which you select in the Skills CLI installer.

- [#49](https://github.com/aloilor/lean-coding-agent/pull/49) [`88ece3f`](https://github.com/aloilor/lean-coding-agent/commit/88ece3f5e6c43f72bde4bda3510d4e364c4954f8) Thanks [@aloilor](https://github.com/aloilor)! - Setup now creates `docs/tasks/`, a task tracker made of Markdown files. Each task is one `TASK-NNN-<name>.md` file, and `docs/tasks/BOARD.md` lists tasks under In progress, To do, Backlog, and Done. The files of finished tasks move to `docs/tasks/done/`, and the board keeps the 10 most recent. You can start a workflow from a task ID, such as `/workflow-feature-development TASK-012`, and the workflow closes the task after review. To add the tracker to an existing project, update your skills and rerun setup. Setup never changes an existing README, board, or task in `docs/tasks/`.

### Patch Changes

- [`bee765b`](https://github.com/aloilor/lean-coding-agent/commit/bee765b27832a67318c370512479f529cb5aa8e7) Thanks [@aloilor](https://github.com/aloilor)! - `workflow-refactor` now tells `plan` that it is writing a refactor plan, so `plan` applies its refactor rules without working out the kind of change from the request.

## 7.1.0

### Minor Changes

- [`8cfec92`](https://github.com/aloilor/lean-coding-agent/commit/8cfec920f76fa72c73d2e3b5ba6ad215bc8e4647) Thanks [@aloilor](https://github.com/aloilor)! - Setup now adds auto-compaction limits for Claude Opus 5.6 (450,000 tokens) and Claude Sonnet 5.6 (350,000 tokens) to `.claude/settings.json`. It keeps the 5.5 limits and any limit you already set. To add the new limits to an existing project, rerun setup. The Claude Code model list that setup shows now offers Fable 5.2, Opus 5.6, and Sonnet 5.6 in place of Fable 5.1, Opus 5.5, and Sonnet 5.5.

## 7.0.0

### Major Changes

- [#43](https://github.com/aloilor/lean-coding-agent/pull/43) [`754a91b`](https://github.com/aloilor/lean-coding-agent/commit/754a91b413f54aad90ea5379398649bac7fcf847) Thanks [@aloilor](https://github.com/aloilor)! - Replace `grilling-fork` and `grill-me-fork` with Matt Pocock's upstream `grilling` and `grill-me` skills, which setup now installs. `grill-with-docs-fork` and `define-conventions` now run `grilling`. Remove the `explorer` subagent. The bundled `grilling` and `how` overrides now tell the agent to spawn a general-purpose sub-agent on `haiku` at `high` effort in Claude Code, or on `gpt-6-luna` at `high` reasoning effort in Codex.

  BREAKING CHANGE: the `grilling-fork` and `grill-me-fork` skills, the `explorer` subagent, and the `--explorer-model` and `--claude-explorer-model` setup options are removed. To migrate:

  1. Run `npx skills remove grilling-fork grill-me-fork`.
  2. Run `npx skills update -p`.
  3. Delete the `how` line from `.agents/skill-overrides/INDEX.md`, because setup keeps existing entries and the old line names `explorer`.
  4. Rerun setup without the removed options. It installs the new skills and overrides, and deletes the `explorer` agent files.

### Minor Changes

- [`224de57`](https://github.com/aloilor/lean-coding-agent/commit/224de577110bddb61dcea7d0013d524fea0c00d2) Thanks [@aloilor](https://github.com/aloilor)! - The Codex `code-reviewer` subagent now defaults to `gpt-6.2-sol` instead of `gpt-6.1-sol`. Its reasoning effort stays `low`. To update an existing project, rerun setup with the default models. The model list that setup shows now offers `gpt-6.3-astra` and `gpt-6.2-sol` in place of `gpt-6-astra` and `gpt-6.1-sol`.

### Patch Changes

- [`ccff05f`](https://github.com/aloilor/lean-coding-agent/commit/ccff05f9a022d1430118aeb7bcb503fdd2c4492e) Thanks [@aloilor](https://github.com/aloilor)! - Shorten the `conventional-commit` description, so the skill takes less context in every session. The agent now uses the skill when you ask to commit or push. A request to push also commits any uncommitted changes first.

## 6.2.0

### Minor Changes

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` now tells agents to ask before irreversible or outward-facing actions: force-pushing, deleting branches or data, publishing, sending messages, or changing shared infrastructure. Pushing a branch and opening a PR need no confirmation. Once the user confirms an action, the agent does not ask again for it in the same task. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` drops its `Bug fixing` section, so agents no longer stop for approval before every direct bug fix. Diagnosis before fixing is still required by the `Root causes` principle, and `workflow-bug-fixing` still asks you to approve the repair plan. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - Agents now skip defensive code for impossible states. The baseline `AGENTS.md` tells them not to add try/catch, null checks, or fallbacks for states no caller can produce, and to validate at system boundaries such as user input, external APIs, and files. `no-mercy-review` and `no-mercy-refactor` add the matching smell, so a review blocks on defensive code the change introduces and a refactor plan can target it. Rerun setup to update an existing project.

### Patch Changes

- [#40](https://github.com/aloilor/lean-coding-agent/pull/40) [`a1256f1`](https://github.com/aloilor/lean-coding-agent/commit/a1256f1cb5b5cf589a0ef8f940ac932993648c91) Thanks [@aloilor](https://github.com/aloilor)! - Plans no longer run the full test suite locally. `plan` now defines Broader checks as the cheapest checks that catch breakage between units or outside the changed files, such as typecheck, lint, build, and the affected modules' test suites. It never lists the full suite, which is left to CI. Workflows also stop repeating checks: implementers run focused tests, `swarm` runs Broader checks once per round, the reviewer relies on the recorded results, and closeout no longer runs checks.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` drops the sentence "This file is the shared baseline." The rule to put project-specific shared rules in `docs/conventions/` stays. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` drops the closing line of its shared stop conditions, "Never silently expand scope or force a green result." The stop conditions above it already cover both cases. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` now has a single `Writing` section in bullets. It replaces the separate `Output language`, `Writing`, and `Writing the reply` sections. The rules are unchanged. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - Before non-trivial work, the baseline `AGENTS.md` now asks for one recommendation when a clearly better approach exists, instead of a two-to-four-bullet comparison of options. The rules to list assumptions, ask when an answer matters, and stop only on serious harm, wasted work, or an architectural dead end are unchanged. Rerun setup to update an existing project.

- [#37](https://github.com/aloilor/lean-coding-agent/pull/37) [`78afc81`](https://github.com/aloilor/lean-coding-agent/commit/78afc81a418eb01deb0a9e8b547148da9e700e82) Thanks [@aloilor](https://github.com/aloilor)! - When you correct an agent, the baseline `AGENTS.md` now lists skills among the files it can suggest updating. Rerun setup to update an existing project.

- [`0890cd2`](https://github.com/aloilor/lean-coding-agent/commit/0890cd27a8e76c2f092237bb6897a0b2b24d5b7d) Thanks [@aloilor](https://github.com/aloilor)! - `grilling-fork` now ends a session only when every fact is looked up, in addition to every branch of the design tree being visited. This syncs the fork with upstream.

## 6.1.0

### Minor Changes

- [#36](https://github.com/aloilor/lean-coding-agent/pull/36) [`3b93d67`](https://github.com/aloilor/lean-coding-agent/commit/3b93d6788a4d1fb8d7b54a8e46029ae8ed24957c) Thanks [@aloilor](https://github.com/aloilor)! - `diagnose` now builds a feedback loop before it forms any theory. The loop is one command that fails on the user's exact symptom, gives the same verdict every run, and finishes in seconds. When the report already contains a failing command, diagnosis uses that command and skips building a loop. Diagnosis then minimizes the repro, ranks 3 to 5 falsifiable hypotheses, and rules them out with runtime evidence until one mechanism is confirmed. Diagnosis may now add throwaway repro files and tagged debug logs, and must remove them and confirm the working tree matches its starting state before it returns. The investigation now has a fixed format with a `CONFIRMED`, `LIKELY`, or `BLOCKED` status, the loop command, other places with the same fault, and the seam where a regression test can catch the bug. `workflow-bug-fixing` brings a `BLOCKED` investigation to the user before planning. Ideas are adapted from mattpocock's `diagnosing-bugs` and pstack's bug-fix playbook. Rerun setup to update an existing project.

- [`6a9bee9`](https://github.com/aloilor/lean-coding-agent/commit/6a9bee984a6b20b1dff36fbcc1674bc2d709c06e) Thanks [@aloilor](https://github.com/aloilor)! - `how` now explains code through the `explorer` subagent instead of a general-purpose one, through a new shipped `how` skill override. The explanation runs on explorer's configured model instead of your session's model. `explorer` now uses `xhigh` reasoning effort instead of `high`, in both Codex and Claude Code, which also applies when `grilling-fork` uses it to look up facts. Rerun setup to get the override and the new effort.

- [#31](https://github.com/aloilor/lean-coding-agent/pull/31) [`958f6ed`](https://github.com/aloilor/lean-coding-agent/commit/958f6ed2a37616b044a44070605d03c2c5c6dda7) Thanks [@aloilor](https://github.com/aloilor)! - Add `no-mercy-refactor`, a short behavior-preserving refactor skill that replaces the upstream `refactor` skill from github/awesome-copilot. It pins the contract to preserve, starts from a green baseline, makes one named refactoring per step, lists common behavior-drift traps, and carries the same smell catalog as `no-mercy-review`. `implement` and `workflow-refactor` now use it, `plan` reads its contract list and smell catalog when planning a refactor and records the target smells in a new Target smells line, and setup installs it with the role skills instead of the upstream `refactor`. Projects set up earlier keep their installed `refactor` copy until you remove it with `npx skills remove refactor`.

- [`eb0b9e0`](https://github.com/aloilor/lean-coding-agent/commit/eb0b9e016618c528dd93d6a01486fae94ec9c7e2) Thanks [@aloilor](https://github.com/aloilor)! - Setup now installs the `bro`, `how`, `why`, and `teach` skills from [backnotprop/pstack](https://github.com/backnotprop/pstack). You invoke them yourself. `bro` restates the agent's last message in plain language. `how` explains how code works or where new code belongs. `why` explains why code is built the way it is, citing commits and PR discussions. `teach` combines `how` and `why` into one paced explanation. Rerun setup to add them to an existing project.

- [#32](https://github.com/aloilor/lean-coding-agent/pull/32) [`145aaff`](https://github.com/aloilor/lean-coding-agent/commit/145aaff56f11f515a27a7b2e6cd9cb3837748568) Thanks [@aloilor](https://github.com/aloilor)! - All three workflows now implement through `swarm`, both for the approved plan and for fixes after a failed review. On `FAIL`, `no-mercy-review` groups the blocking findings into Work Units in the review file, defaulting to one unit, and `swarm` runs them like a plan's. `swarm` accepts a single unit and runs it as one wave with one worker, without the ownership check. It no longer requires a clean working tree. It stages existing changes as a wave 0 checkpoint, so ADRs or an incident draft written during planning no longer block it. The agent can now invoke `swarm`. `swarm` no longer writes a report file under `.agents/swarm-reports/`. It ends with a chat summary that the workflow passes to the reviewer in place of the implementer's handoff. A swarm gap or `BLOCKED` unit stops the workflow before review.

  The bug-fixing workflow now diagnoses before it plans, so `plan` researches and grills from the diagnostician's evidence. The workflow skills are cut to their step order, approval gates, and workflow-specific rules. What `plan`, `swarm`, `implement`, and `no-mercy-review` already say is no longer repeated. `AGENTS.md` now says to give retries, fix rounds, review passes, and follow-ups to a fresh subagent, and to resume one only when it holds state that is costly to move.

- [`9a646bc`](https://github.com/aloilor/lean-coding-agent/commit/9a646bcb1a19587edd89c9a8f93facd4d15818fb) Thanks [@aloilor](https://github.com/aloilor)! - `AGENTS.md` now sends prose to `unslop-fork`, the agent's replies included, and docs, PR descriptions, and commit messages to `technical-writing-fork`. A new **Writing the reply** section holds the core reply rules, so the reply follows them even before the skill loads. Both rules copy pstack's `poteto-mode`. The two skills are forks of pstack's `unslop` and `technical-writing` with only their names and invocation policy changed, so the agent can invoke them itself. Setup installs the forks in place of pstack's originals. Rerun setup to get them and the new `AGENTS.md`. Setup leaves earlier `unslop` and `technical-writing` installs in place. Remove them with `npx skills remove` if you want.

### Patch Changes

- [`a087789`](https://github.com/aloilor/lean-coding-agent/commit/a087789e4fd670f6ae53fa4cca8e4c041fc72cf4) Thanks [@aloilor](https://github.com/aloilor)! - The baseline `AGENTS.md` adds pstack's candor rule to the operating principles. When asked whether to do something, invited to add scope, or shown an approach, the agent gives its real judgment, and no is an acceptable answer.

- [`a2e9e9f`](https://github.com/aloilor/lean-coding-agent/commit/a2e9e9f885f93c325f30bba39f79acd948119914) Thanks [@aloilor](https://github.com/aloilor)! - Tighten `no-mercy-refactor`: it now finishes only when every smell the plan targets is gone. Each step uses the move picked from the smell catalog instead of a partial list of refactorings. The behavior-drift traps are now language-neutral instead of JavaScript-specific. The advice to prefer tool-driven renames is gone, since coding agents usually have no such tool.

- [`d4ed342`](https://github.com/aloilor/lean-coding-agent/commit/d4ed342000b505e1fa3441d94066c2523b580d10) Thanks [@aloilor](https://github.com/aloilor)! - `no-mercy-review` now defines each design smell in plain terms, with what the smell looks like and the fix, so the reviewer can recognize it without already knowing the name.

- [#35](https://github.com/aloilor/lean-coding-agent/pull/35) [`706687a`](https://github.com/aloilor/lean-coding-agent/commit/706687a6920b1875f655bf84d5df5383c73ac0f9) Thanks [@aloilor](https://github.com/aloilor)! - The workflows now apply the engineering principles instead of only asking for them to be cited. The baseline `AGENTS.md` routes planning, implementing, debugging, and reviewing to the `principles` index, and `plan`, `implement`, `diagnose`, and `no-mercy-review` read it before deciding. Specific steps name the principle behind them, such as `principle-subtract-before-you-add` for ordering refactor steps. When a review finding stays open after a fix round, each workflow applies `principle-attack-the-premise` and tests the premise the failed fixes share before trying again. The reviewer flags a diff that contradicts a choice the plan's Principles Applied section records. Rerun setup to update an existing project.

- [`daaa656`](https://github.com/aloilor/lean-coding-agent/commit/daaa656621e13ccdb150a2c9f22366814cd7da9a) Thanks [@aloilor](https://github.com/aloilor)! - `implement` now always uses `tdd`. If the plan is a refactor, meaning it lists Target smells, it also loads `no-mercy-refactor`, and `swarm` names that skill in each unit brief for those plans. Before, the worker decided on its own whether the work counted as a refactor and picked one skill or the other. Rerun setup to update an existing project.

- [`e41b61b`](https://github.com/aloilor/lean-coding-agent/commit/e41b61b89b84dcc931f3bdd6fc41003aa9e4bb97) Thanks [@aloilor](https://github.com/aloilor)! - Synced `grilling-fork` and `domain-modeling-fork` with upstream. `grilling-fork` no longer asks questions while its sub-agents are still exploring, so a round's questions don't change or arrive in extra batches while you answer. `domain-modeling-fork` links "bounded context" to Martin Fowler's definition.

- [`657a008`](https://github.com/aloilor/lean-coding-agent/commit/657a008ac84929ff47760724d4bcd538110dd4cc) Thanks [@aloilor](https://github.com/aloilor)! - Rewrite `AGENTS.md` to follow the `unslop-fork` rules it now points to: sentence case headings, bold lead-ins that end in a period, and periods in place of dashes and semicolons. The rules themselves are unchanged. The workflow skills now cite the renamed **Workflow delegation** and **Shared stop conditions** sections.

## 6.0.0

### Major Changes

- [#26](https://github.com/aloilor/lean-coding-agent/pull/26) [`bf61b3b`](https://github.com/aloilor/lean-coding-agent/commit/bf61b3b307e58a62946c7473161cd45ac5d0136d) Thanks [@aloilor](https://github.com/aloilor)! - Rework `implement`: it no longer writes an implementation report. It ends with a short handoff in chat: status, acceptance-criteria status with evidence, verification results, resolved review findings, and deviations or blockers. In workflows, the main agent passes that handoff to the reviewer. `implement` also never runs the full suite or the plan's Broader checks; the workflow's main agent or `swarm` runs them. The skill is shorter: it drops rules already owned by `AGENTS.md`, the workflows, `plan`, and the `tdd` and `refactor` skills. `code-review` now checks test coverage in the diff instead of self-reported RED evidence. `swarm` workers return the same `implement` handoff, and the ownership check now relies only on `git status`. The `tdd` override no longer requires broader checks to pass.

  BREAKING CHANGE: workflows no longer produce `.agents/implementation-reports/implementation_YYYYMMDD_<name>.md`, and `implement` no longer bundles `references/implementation-report.md`. To migrate, rerun setup to refresh the skills. You can delete `.agents/implementation-reports/`.

- [#27](https://github.com/aloilor/lean-coding-agent/pull/27) [`b894f93`](https://github.com/aloilor/lean-coding-agent/commit/b894f9340767e5f8222a2181315591c82b396c71) Thanks [@aloilor](https://github.com/aloilor)! - Rename `code-review` to `no-mercy-review` so it no longer hides Claude Code's built-in `/code-review`, and cut it roughly in half. In Claude Code the reviewer now runs the built-in `code-review` at `high` to hunt correctness bugs and verifies its leads; elsewhere it does that hunt itself. The security and design-smell tables become short lists, and the reviewer re-reads every cited line before reporting. When test coverage is doubtful, it inverts one condition the change adds to check that the tests catch it. Verdicts now match the `implement` handoff and `swarm`: `PASS`, `FAIL`, or `BLOCKED`, with no separate `WARNING`. A review keeps one file, `.agents/code-reviews/review_YYYYMMDD_<name>.md`, updated on each pass, and the review template is trimmed to verdict, pass log, findings, coverage, and out-of-scope notes, with three worked examples. Incident finalization moves from the reviewer to the main agent, after the final checks, so the reviewer edits only its review file.

  BREAKING CHANGE: the `code-review` skill is renamed to `no-mercy-review`, verdicts change from `APPROVE`/`WARNING`/`BLOCK` to `PASS`/`FAIL`/`BLOCKED`, and review files drop the `_pass_N` suffix. To migrate, run `npx skills remove code-review`, then rerun setup to install `no-mercy-review` and refresh the `code-reviewer` agent.

- [#26](https://github.com/aloilor/lean-coding-agent/pull/26) [`bf61b3b`](https://github.com/aloilor/lean-coding-agent/commit/bf61b3b307e58a62946c7473161cd45ac5d0136d) Thanks [@aloilor](https://github.com/aloilor)! - Remove `workflow-review`. It only spawned `code-reviewer` and recorded a review pass, which running `code-review` directly already does. For a review in its own context, ask the agent to spawn `code-reviewer`.

  BREAKING CHANGE: the `workflow-review` skill is removed. To migrate, run `npx skills remove workflow-review`.

### Minor Changes

- [#24](https://github.com/aloilor/lean-coding-agent/pull/24) [`728fccc`](https://github.com/aloilor/lean-coding-agent/commit/728fccc735507113c80a27b0a2232432737ca034) Thanks [@aloilor](https://github.com/aloilor)! - Add the user-invoked `swarm` skill. After you approve a plan, `swarm` runs one `implementer` per Work Unit in parallel, wave by wave, in a shared working tree. It checks after each wave that every unit edited only its own files, runs the plan's broader checks once, and writes one report to `.agents/swarm-reports/`. It never reviews or commits. `plan` gains a Work Units section: a single unit by default, or up to 10 units that own separate files, with a justification for the split. `implement` gains a Swarm Unit Mode for workers. Setup now git-ignores `.agents/swarm-reports/`.

- [#28](https://github.com/aloilor/lean-coding-agent/pull/28) [`268b735`](https://github.com/aloilor/lean-coding-agent/commit/268b7353b689f94ccfc221c8df4c36be66e8b6b3) Thanks [@aloilor](https://github.com/aloilor)! - Add the `principles` skill, an index of 13 engineering principles from [pstack](https://github.com/backnotprop/pstack) copied word for word from the Principles section of its `poteto-mode` skill. Each entry says when the principle applies, and the agent reads that principle's own skill in full before applying it. `AGENTS.md`, project conventions, and the approved plan win on conflict. Setup now installs `principles` alongside the role skills and the 13 unmodified `principle-*` skills from pstack. The plan template, the review template, and the `implement` handoff gain a field naming each principle that shaped a decision and the choice it changed.

### Patch Changes

- [#29](https://github.com/aloilor/lean-coding-agent/pull/29) [`fc21ee7`](https://github.com/aloilor/lean-coding-agent/commit/fc21ee7b062bf1b43696993a0bff04bc43fd6067) Thanks [@aloilor](https://github.com/aloilor)! - Trim the baseline `AGENTS.md` from 666 to 522 words without changing its rules. The "During implementation" list is removed because the operating principles already cover it; its one new rule, removing what your change made unused, moves into Scoped Impact. Also removed: the sentence restricting `workflow-*` skills to explicit invocation, which their skill settings already enforce, a pointer to `workflow-bug-fixing`, and an example question. The conventions-loading rule is shorter.

## 5.0.0

### Major Changes

- [#23](https://github.com/aloilor/lean-coding-agent/pull/23) [`66fef75`](https://github.com/aloilor/lean-coding-agent/commit/66fef75a069a48cb3973c550bb435fc161839aa5) Thanks [@aloilor](https://github.com/aloilor)! - Replace `lean-grill-with-docs` with `grill-with-docs-fork`, `grill-me-fork`, `grilling-fork`, and `domain-modeling-fork`, forks of Matt Pocock's `grill-with-docs`, `grill-me`, `grilling`, and `domain-modeling` skills. The forks stay as close to upstream as possible: `grill-with-docs-fork` runs `grilling-fork` and `domain-modeling-fork` and can be called by `plan`, `grill-me-fork` is a user-invoked shortcut to `grilling-fork`, `grilling-fork` looks facts up through the `explorer` subagent, and `domain-modeling-fork` keeps `GLOSSARY.md` and ADRs in `docs/conventions/`. `plan` runs `grill-with-docs-fork` and no longer cuts the grill short, `define-conventions` runs only `grilling-fork`, and setup's `--docs-dir` override now targets `domain-modeling-fork`.

  BREAKING CHANGE: the `lean-grill-with-docs` skill is removed. To migrate, run `npx skills remove lean-grill-with-docs`, then `npx skills add aloilor/lean-coding-agent --skill grill-with-docs-fork --skill grill-me-fork --skill grilling-fork --skill domain-modeling-fork`. If you used `--docs-dir`, delete `.agents/skill-overrides/lean-grill-with-docs.md` and its `INDEX.md` entry, then rerun setup with the same `--docs-dir`.

- [`19803ed`](https://github.com/aloilor/lean-coding-agent/commit/19803edf608292d5a7aa6de41ec6e1eb4d1d9b85) Thanks [@aloilor](https://github.com/aloilor)! - Rename `git-conventional-commit` to `conventional-commit` and trim it to its essential rules. It now also covers failed hooks and required commit trailers.

  BREAKING CHANGE: the `git-conventional-commit` skill is now `conventional-commit`. To migrate, run `npx skills remove git-conventional-commit`, then `npx skills add aloilor/lean-coding-agent --skill conventional-commit`.

### Patch Changes

- [#23](https://github.com/aloilor/lean-coding-agent/pull/23) [`66fef75`](https://github.com/aloilor/lean-coding-agent/commit/66fef75a069a48cb3973c550bb435fc161839aa5) Thanks [@aloilor](https://github.com/aloilor)! - Remove the bug-fix step from `plan`. `workflow-bug-fixing` already decides when diagnosis happens, and the plan template already asks for the confirmed root cause.

- [`1dcc3ef`](https://github.com/aloilor/lean-coding-agent/commit/1dcc3efa2c82b3199ec29af6ebf0787b15237a2d) Thanks [@aloilor](https://github.com/aloilor)! - Remove the "Explicit Omissions" principle from the baseline `AGENTS.md`. Agents no longer have to end every task with a `Did Not Do` note.

## 4.0.0

### Major Changes

- [#21](https://github.com/aloilor/lean-coding-agent/pull/21) [`bd01cf1`](https://github.com/aloilor/lean-coding-agent/commit/bd01cf1c0ba28d43e670cf57eb60f4056202d2fa) Thanks [@aloilor](https://github.com/aloilor)! - Rework the `plan` skill into a standalone goal → research → interview flow. It restates the goal, compares viable approaches and recommends one, then runs `lean-grill-with-docs` until the requirements are clear. Plans gain an Approaches Considered section, reference patterns, and public interface signatures, including class signatures. Acceptance criteria and verification merge into one table, and Revisions appears only when an approved plan changes. The skill now bundles small, Django, and complex example plans.

  Remove the `workflow-planning` skill. Run `plan` directly to plan without implementing.

  Remove the `planner` subagent. The feature, refactor, and bug-fixing workflows now run `plan` in the main session, so the grill asks you directly instead of relaying questions through a subagent. Planning uses your session's model, and setup no longer accepts `--planner-model` or `--claude-planner-model`.

  Upgrading: rerun setup without the planner model options. It refreshes the `plan` skill and deletes the old `planner` agent from `.codex/agents/` and `.claude/agents/`. Delete the installed `workflow-planning` skill folder yourself.

- [#20](https://github.com/aloilor/lean-coding-agent/pull/20) [`5335eea`](https://github.com/aloilor/lean-coding-agent/commit/5335eeaa8bd3dd613e1a7e16f957e93d83932a02) Thanks [@aloilor](https://github.com/aloilor)! - Remove agent lessons. Setup no longer creates `.agents/lessons/`, and the baseline `AGENTS.md` no longer reads `.agents/lessons/LESSONS.md` or offers to create lessons. When you correct the agent, it now suggests updating the file that owns the behavior: a prompt, workflow, skill override, or `docs/conventions/` file. The baseline also gains a **Discuss Before Acting** principle: questions and floated suggestions are treated as discussion unless implementation is clearly authorized.

  Upgrading: rerun setup to refresh `AGENTS.md`. Existing `.agents/lessons/` folders are left in place but no longer read; move any rules worth keeping into `docs/conventions/`, then delete the folder.

### Minor Changes

- [`adcca7b`](https://github.com/aloilor/lean-coding-agent/commit/adcca7bfb777d9540776d1ea527b83329d88bb75) Thanks [@aloilor](https://github.com/aloilor)! - Setup now installs the `technical-writing` and `unslop` skills from [backnotprop/pstack](https://github.com/backnotprop/pstack). Rerun setup to add them to an existing project.

### Patch Changes

- [#21](https://github.com/aloilor/lean-coding-agent/pull/21) [`bd01cf1`](https://github.com/aloilor/lean-coding-agent/commit/bd01cf1c0ba28d43e670cf57eb60f4056202d2fa) Thanks [@aloilor](https://github.com/aloilor)! - Remove the Standard Artifacts table from the baseline `AGENTS.md`. The `plan`, `implement`, `code-review`, and `diagnose` skills already define their artifact paths, so the table only repeated them. Workflows now reference only **Workflow Delegation** and **Shared Stop Conditions** in `AGENTS.md`.

## 3.0.0

### Major Changes

- [#17](https://github.com/aloilor/lean-coding-agent/pull/17) [`bd35348`](https://github.com/aloilor/lean-coding-agent/commit/bd3534867c55d85948065cb76cc53b16078de75f) Thanks [@aloilor](https://github.com/aloilor)! - Add the `plan`, `diagnose`, `implement`, and `code-review` skills. Workflow subagents now load them, and you can run any of them directly without a workflow. Each skill bundles its artifact template, so setup no longer copies templates into `.agents/templates/`.

  Upgrading: rerun setup. It installs the four new skills, which the refreshed subagents need. You can delete the old `.agents/templates/` folder, because nothing reads it anymore.

## 2.4.0

### Minor Changes

- [`c451883`](https://github.com/aloilor/lean-coding-agent/commit/c4518830a11a1d37349d5d859d40bb2c82108070) Thanks [@aloilor](https://github.com/aloilor)! - Stop installing `agent-browser` during setup: no dev dependency, browser runtime, upstream skill, or `node_modules/` gitignore entry.

### Patch Changes

- [`2ab2586`](https://github.com/aloilor/lean-coding-agent/commit/2ab2586811da0dfbdce3c0b0f921d93ad5a297ff) Thanks [@aloilor](https://github.com/aloilor)! - Document why setup denies the `Artifact` and `PowerShell` Claude Code tools.

- [`1670961`](https://github.com/aloilor/lean-coding-agent/commit/1670961c8218c8a7450f4425e20835eea5ea8be9) Thanks [@aloilor](https://github.com/aloilor)! - Show time until the 5-hour and 7-day rate limits reset in the Claude Code status line.

## 2.3.2

### Patch Changes

- [#14](https://github.com/aloilor/lean-coding-agent/pull/14) [`171b977`](https://github.com/aloilor/lean-coding-agent/commit/171b9776b567355a7fc23864d1411e2d01b91c1b) Thanks [@aloilor](https://github.com/aloilor)! - Setup adds `Artifact` and `PowerShell` to `permissions.deny` in `.claude/settings.json` when missing, keeping existing deny rules.

## 2.3.1

### Patch Changes

- [#12](https://github.com/aloilor/lean-coding-agent/pull/12) [`a242a5b`](https://github.com/aloilor/lean-coding-agent/commit/a242a5b113e03f4be2eb79b8a3464737ad9cfe5b) Thanks [@aloilor](https://github.com/aloilor)! - Change the Codex `bug-diagnostician` default reasoning effort from `max` to `xhigh`.

## 2.3.0

### Minor Changes

- [#10](https://github.com/aloilor/lean-coding-agent/pull/10) [`2d76456`](https://github.com/aloilor/lean-coding-agent/commit/2d76456523bdf152053ff52fb979ef4c8dd5c879) Thanks [@aloilor](https://github.com/aloilor)! - Setup now adds default Claude Code auto-compaction limits (`modelSettings.<model>.autoCompactWindow`) to `.claude/settings.json` for each model that has none.

## 2.2.0

### Minor Changes

- [`c49005c`](https://github.com/aloilor/lean-coding-agent/commit/c49005c64ec32cbfbe78fd37f1f9c521916866fd) Thanks [@aloilor](https://github.com/aloilor)! - Setup now installs a Claude Code status line in `.claude/statusline.mjs` and registers it in `.claude/settings.json` when no status line is set.

- [`a382dcd`](https://github.com/aloilor/lean-coding-agent/commit/a382dcd1f1696360e7b4871f31b9aa89c9ffc025) Thanks [@aloilor](https://github.com/aloilor)! - Run `workflow-*` skills only when the user explicitly invokes them.

## 2.1.0

### Minor Changes

- [#7](https://github.com/aloilor/lean-coding-agent/pull/7) [`247a3ef`](https://github.com/aloilor/lean-coding-agent/commit/247a3ef0a6b978e1681434bd26199793903e89f4) Thanks [@aloilor](https://github.com/aloilor)! - Make incident reports opt-in. `workflow-bug-fixing` now creates `docs/incidents/incident_YYYYMMDD_<name>.md` only when the user requests one, and carries the diagnosis through the approved plan otherwise. Rerun setup to update the installed baseline, agents, and templates.

## 2.0.0

### Major Changes

- [#5](https://github.com/aloilor/lean-coding-agent/pull/5) [`a3d9a15`](https://github.com/aloilor/lean-coding-agent/commit/a3d9a15629071df1df447d803a5235979824266f) Thanks [@aloilor](https://github.com/aloilor)! - Replace `init-conventions` with `define-conventions`, rebuilt from scratch as a grill on the rules a repo cannot show. The old skill name is gone, with no alias. Convention output changes too: `WORKFLOWS.md` is replaced by `CHANGE-PROCESS.md` and `DEPLOYMENT.md`, with setup traps moving to `TESTING.md` and generated files to `CODING-STANDARDS.md`. The general commands section and fixed templates are gone. The baseline `AGENTS.md` now says when to load the new files. Rerun the skill to migrate an existing `WORKFLOWS.md`; it grills migrated content before keeping it.

## 1.1.0

### Minor Changes

- [`392e2d8`](https://github.com/aloilor/lean-coding-agent/commit/392e2d87afe8ce6742cad5f1101d751a6529ec73) Thanks [@aloilor](https://github.com/aloilor)! - Add an `explorer` subagent, and have `lean-grill-with-docs` use it for fact lookups when available.

## 1.0.0

### Major Changes

- [`65913b7`](https://github.com/aloilor/lean-coding-agent/commit/65913b78f465c087aec36d135ab9ab8b06a4a5bf) Thanks [@aloilor](https://github.com/aloilor)! - Replace the feature-specification workflow with a general planning-only workflow.

- [`c5aa456`](https://github.com/aloilor/lean-coding-agent/commit/c5aa4564f8dbc306ff3a899cb60ecab217571c1a) Thanks [@aloilor](https://github.com/aloilor)! - Remove Codex plugin packaging; install selected skills from this repository with the Skills CLI.

### Minor Changes

- [`5c795da`](https://github.com/aloilor/lean-coding-agent/commit/5c795da8a0a98af8759cd1449f5c182a04db74ab) Thanks [@aloilor](https://github.com/aloilor)! - Add an implementation-report template and tighten the plan and code-review templates: open-question approval gate, declared new dependencies, revision log, verdict-first reviews, and finding IDs tracked across review passes.

- [`3b31261`](https://github.com/aloilor/lean-coding-agent/commit/3b312617305eb88f400de46aee4d695e42ba323b) Thanks [@aloilor](https://github.com/aloilor)! - Change Claude Code subagent defaults: `planner` and `code-reviewer` now use `opus` with `low` effort, and `bug-diagnostician` and `implementer` use `haiku` with `xhigh` effort. Remove the stale SQL guidance mention from the `code-reviewer` description.

- [`d555503`](https://github.com/aloilor/lean-coding-agent/commit/d55550391082d72ae082476a63fe171ff7ca8ad4) Thanks [@aloilor](https://github.com/aloilor)! - Set up Codex, Claude Code, or both: install Claude Code subagents with selectable models and install upstream skills for the selected coding agents.

- [`7f77c11`](https://github.com/aloilor/lean-coding-agent/commit/7f77c113e65b854520b4d89e224baf82549a0f65) Thanks [@aloilor](https://github.com/aloilor)! - Let the Skills CLI own baseline skill installation, updates, and removal. Setup preserves the selected skills instead of copying sibling folders or pruning retired skills and no longer bundles release metadata. Existing projects should rerun `npx skills add aloilor/lean-coding-agent` to register the desired skills with the CLI.

- [`bec2ede`](https://github.com/aloilor/lean-coding-agent/commit/bec2ede1bad90e1ffce0fe0ca81dc0d5a1444aca) Thanks [@aloilor](https://github.com/aloilor)! - Add the feature-specification skill for writing client-approvable feature specs from a fixed template.

- [`f256cb5`](https://github.com/aloilor/lean-coding-agent/commit/f256cb567be93c0018e732767d9f06b5052e6263) Thanks [@aloilor](https://github.com/aloilor)! - Rename `grill-with-docs` to `lean-grill-with-docs` to identify it as part of Lean Coding Agent. Update existing invocations to `$lean-grill-with-docs` and rename any project override from `.agents/skill-overrides/grill-with-docs.md` to `.agents/skill-overrides/lean-grill-with-docs.md`, updating its index entry and skill references. Remove the old installed skill folder after reinstalling.

  `lean-grill-with-docs` now keeps its documentation in `docs/conventions/`: `docs/conventions/GLOSSARY.md` (and `docs/conventions/GLOSSARY-MAP.md`) instead of the repo root, and ADRs in `docs/conventions/adr/` instead of `docs/adr/`; move existing files there. Add a `--docs-dir <folder>` option to setup. It writes a `lean-grill-with-docs` skill override so the project's `GLOSSARY.md`, `GLOSSARY-MAP.md`, and ADRs live in the chosen folder instead of `docs/conventions/`. Projects can also set the folder by writing that override by hand.

- [`715ce8b`](https://github.com/aloilor/lean-coding-agent/commit/715ce8b888bbe8f971b022074ed3cd0dbb2918a6) Thanks [@aloilor](https://github.com/aloilor)! - Add maintain-changelog to curate meaningful changes from Git history into a Keep a Changelog document, reconcile repeated updates, and apply Semantic Versioning.

- [`beba7f8`](https://github.com/aloilor/lean-coding-agent/commit/beba7f846909a50b5a5ddbf3eabef25695d9b1cf) Thanks [@aloilor](https://github.com/aloilor)! - Replace `codebase-onboarding` with `init-conventions`, which writes repo-specific, verified conventions to `docs/conventions/CODING-STANDARDS.md`, `TESTING.md`, and `WORKFLOWS.md` from repo evidence, commands it runs, and a user interview. Setup no longer seeds `agent-context/`. Projects installed with the Skills CLI need to add `init-conventions` again.

- [`bbaa2dd`](https://github.com/aloilor/lean-coding-agent/commit/bbaa2dddee7ffa5440db2194cd11535ef7e128f5) Thanks [@aloilor](https://github.com/aloilor)! - Install Anthropic's skill-creator in projects initialized by setup.

### Patch Changes

- [`2753316`](https://github.com/aloilor/lean-coding-agent/commit/27533162baed9d4dba6d82b1ad3756b61722093f) Thanks [@aloilor](https://github.com/aloilor)! - Fix invalid frontmatter so the Skills CLI discovers the `init-conventions` skill.

- [`03be5c8`](https://github.com/aloilor/lean-coding-agent/commit/03be5c89465ba35f1c4cbc9ef4ee8dc56e47c13d) Thanks [@aloilor](https://github.com/aloilor)! - Stop appending a baseline edit prohibition to initialized `AGENTS.md` and `CLAUDE.md` files. Setup now copies the bundled baseline snapshots verbatim on every run.

- [`07b7498`](https://github.com/aloilor/lean-coding-agent/commit/07b7498ac602dbd42a06041571465698afc4ba00) Thanks [@aloilor](https://github.com/aloilor)! - Remove the custom release and skill update checker in favor of `npx skills check`.

## 0.3.0

### Minor Changes

- [`814d83b`](https://github.com/aloilor/lean-coding-agent/commit/814d83b2f1506f95bb8c7683d27aff3e1688755b) Thanks [@aloilor](https://github.com/aloilor)! - Install a session-start release check with the plugin.
