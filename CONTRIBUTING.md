# Contributing

## Repository layout

The [`skills/`](skills/) directory contains the source skills. The setup skill's `references/` directory contains baseline snapshots it needs when installed on its own. Update those copies when their source files change.

## Skill overrides

Edit skill overrides in [`skills/skill-overrides/`](skills/skill-overrides/) only. Enable the repository hooks once:

```sh
git config core.hooksPath .githooks
```

The pre-commit hook then mirrors staged override changes into the setup skill's `references/skill-overrides/` and stages the copies. Run `npm run sync-skill-overrides` to sync manually, or `npm run check-skill-overrides` to check for drift.

## Upstream forks

Some skills in [`skills/`](skills/) are copies of upstream skills with small edits of our own. [`scripts/upstream-forks.json`](scripts/upstream-forks.json) lists each fork, its upstream, the files it tracks, and the upstream commit it was copied from. For `principles`, which copies part of pstack's `poteto-mode`, the script compares principle entries by title instead of whole files.

To pull in upstream changes, run the repo-only `sync-upstream-forks` skill (`/sync-upstream-forks` in Claude Code, `$sync-upstream-forks` in Codex). It runs `npm run sync-upstream-forks`, which writes clean merges to the working tree and reports conflicts and decisions, then helps you review them. Nothing is committed. The [`Upstream forks`](.github/workflows/upstream-forks.yml) workflow runs the same check every day and keeps one issue labeled `upstream-forks` open while upstream has changes we haven't merged.

When you fork another upstream skill, add it to the manifest with the upstream commit you copied.

## Tests

Run the Node.js test suite, which checks setup initialization, agent installation, reruns, and failure handling:

```sh
node --test
```

## Releases

The root [`package.json`](package.json) is the release version source. This repository uses Changesets to version the skills collection and prepare GitHub releases. Install the development dependencies with `npm ci`, then add a changeset for each user-facing change:

```sh
npm run changeset
```

The release workflow opens a version pull request after changesets reach `main`. It merges that pull request on the 1st and 15th of each month, and a maintainer can merge it sooner. The merge updates `package.json` and `CHANGELOG.md`, then creates a GitHub tag and release for the skills collection.
