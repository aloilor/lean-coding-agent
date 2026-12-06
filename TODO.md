# TODO

Open items only, one line each. Delete an item when it's done. Git history and [CHANGELOG.md](CHANGELOG.md) keep the record. Put longer designs in `.agents/plans/`. Track each item here or in a GitHub issue, never both.

## Now

## Next

- Update the workflows to spawn multiple implementers and reviewers so work runs in parallel.
- Use fresh agents for every implement-review loop pass: spawn a new implementer to address review findings and a new reviewer to check the resulting changes, passing context through durable artifacts instead of resuming previous agents.
- Add adversarial plan review: given a plan, spawn an agent from a different coding system to challenge its assumptions, identify gaps and risks, and suggest improvements (for example, Claude Code reviews a plan drafted by Codex).

## Later

- Check that the upstream skills setup installs by name (`bro`, `how`, `why`, `teach`, `tdd`, `handoff`, `eli5`, `skill-creator`, and the 13 `principle-*` leaves) still exist upstream, so a rename upstream doesn't break setup.
