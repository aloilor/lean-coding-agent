# TODO

Open items only, one line each. Delete an item when it's done. Git history and [CHANGELOG.md](CHANGELOG.md) keep the record. Put longer designs in `.agents/plans/`. Track each item here or in a GitHub issue, never both.

## Now

## Next

- Try to replace `grill-with-docs-fork` and `domain-modeling-fork` with the upstream skills. Upstream `grill-with-docs` sets `disable-model-invocation`, so `plan` would have to load `grilling` and `domain-modeling` itself. An override would keep the glossary and ADRs in `docs/conventions/`, and setup's `--docs-dir` would have to target it.
- Add adversarial plan review: given a plan, spawn an agent from a different coding system to challenge its assumptions, identify gaps and risks, and suggest improvements (for example, Claude Code reviews a plan drafted by Codex).

## Later

- Check that the upstream skills setup installs by name (`bro`, `how`, `why`, `teach`, `grilling`, `grill-me`, `tdd`, `handoff`, `eli5`, `skill-creator`, and the 13 `principle-*` leaves) still exist upstream, so a rename upstream doesn't break setup.
