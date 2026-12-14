# Change process

## Branches, commits, and PRs

- **Small changes go straight to `main`.** Commit and push directly, with no branch or PR. This is the default for small, low-risk changes such as README and docs edits, typos, `TODO.md`, these conventions, and small fixes whose checks pass locally.
- **Branch and PR for larger work.** Start from an up-to-date `main`. Name branches `<type>/<description>` per [Conventional Branch 1.1.0](https://conventionalbranch.org/), using `feat/`, `fix/`, or `chore/`. `docs`, `refactor`, and `test` work goes under `chore/`.
- **Trunk-based:** `main` is the only long-lived branch. Split larger work into small PRs.
- **Commits.** Use the `conventional-commit` skill.
- **Changeset.** Add one with `npm run changeset` in the same PR or commit for changes that reach skill users. Skip it for repo-only changes such as tests, `TODO.md`, or these conventions.
- **PR.** Keep to one concern. Write the title as a Conventional Commit, since it becomes the commit on `main`. The body says what changed, why, and how it was verified.
- **Merge.** The author reviews the diff, then runs `gh pr merge --squash --delete-branch`. Agents open PRs but merge only when asked.

## CI and release

- `.github/workflows/ci.yml` runs `node --test` and `npm run check-skill-overrides` on PRs to `main` and pushes to `main`. `release.yml` also starts it on the version PR, where it posts a `Test` commit status because the ruleset ignores dispatched check runs. A ruleset on `main` blocks a PR merge until its `Test` check passes on a branch that is up to date with `main`.
- `.github/workflows/release.yml` runs on every push to `main`. When changesets are pending, it opens the `chore: version skills` PR from `changeset-release/main`, a generated branch exempt from the naming rule. It then starts CI on that branch, because GitHub holds the PR's own run for approval.
- On the 1st and 15th of each month, `release.yml` merges the version PR if `Test` passes. To release sooner, merge the PR yourself.
- Merging the version PR updates `package.json` and `CHANGELOG.md`, then creates the tag and GitHub release. Do not bump the version by hand.
