---
name: sync-upstream-forks
description: Merge upstream changes into this repo's forked skills (grilling-fork, grill-me-fork, grill-with-docs-fork, domain-modeling-fork, unslop-fork, technical-writing-fork, and principles) and review them with the user. Use for /sync-upstream-forks, or when the weekly upstream-forks issue reports changes.
disable-model-invocation: true
metadata:
  internal: true
---

# Sync upstream forks

Several skills in `skills/` are copies of upstream skills with small edits of our own: new skill names, the `explorer` subagent, `docs/conventions/` paths, and invocation policy. `scripts/upstream-forks.json` records the upstream commit each fork was copied from, called its base. `scripts/sync-upstream-forks.mjs` compares the base, our fork, and upstream's latest commit. Upstream changes land, and our edits stay.

## Steps

1. Run `git status`. If `skills/` or `scripts/upstream-forks.json` has uncommitted changes, ask the user to commit or stash them first, so the sync diff stands on its own.
2. Run `node scripts/sync-upstream-forks.mjs`. It writes every clean merge, moves the base of each fork that merged fully, and prints a report. Exit code 0 means nothing needs a decision. Exit code 1 means conflicts or decisions remain. Exit code 2 means the script failed. Report its error and stop.
3. Show the report and `git diff`. For each merged change, say in one or two sentences what upstream changed and whether it still fits our edits. To learn why upstream changed something, read the upstream commits between the two hashes in the report, for example with `gh api repos/<owner>/<repo>/compare/<base>...<head>`.
4. For each conflict, the script left our file unchanged. Propose a resolution that takes upstream's change and keeps the purpose of our edit. Show it, and apply it only after the user approves. When every conflict in a fork is resolved, set that fork's `base` in the manifest to the upstream hash from the report.
5. Put each decision to the user with your recommendation:
   - A new upstream principle. Adopting it means adding the entry to `skills/principles/SKILL.md`, the leaf to setup's pstack group in `skills/setup-lean-coding-agent/scripts/setup-lean-coding-agent.mjs`, and the leaf to `tests/setup-project.test.mjs` and the README.
   - A kept principle removed, renamed, or moved upstream. Update the same places, because setup fails if it installs a leaf that no longer exists.
   - A changed "Bundled skills live at" line, or a tracked file deleted upstream.

   When every decision in a fork is settled, set its `base` to the upstream hash from the report.
6. For each note about an untracked upstream file being added or deleted, tell the user. Add the file to the fork's `files` list only if the user wants to track it.
7. Run `node --test` and report the result.
8. Stop before committing. Tell the user that a commit changing fork content needs a patch changeset (`npm run changeset`), because forks ship to users. A commit that only moves a `base` needs none.
