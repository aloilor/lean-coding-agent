---
"lean-coding-agent": major
---

Replace `lean-grill-with-docs` with `grill-with-docs-fork`, `grill-me-fork`, `grilling-fork`, and `domain-modeling-fork`, forks of Matt Pocock's `grill-with-docs`, `grill-me`, `grilling`, and `domain-modeling` skills. The forks stay as close to upstream as possible: `grill-with-docs-fork` runs `grilling-fork` and `domain-modeling-fork` and can be called by `plan`, `grill-me-fork` is a user-invoked shortcut to `grilling-fork`, `grilling-fork` looks facts up through the `explorer` subagent, and `domain-modeling-fork` keeps `GLOSSARY.md` and ADRs in `docs/conventions/`. `plan` runs `grill-with-docs-fork` and no longer cuts the grill short, `define-conventions` runs only `grilling-fork`, and setup's `--docs-dir` override now targets `domain-modeling-fork`.

BREAKING CHANGE: the `lean-grill-with-docs` skill is removed. To migrate, run `npx skills remove lean-grill-with-docs`, then `npx skills add aloilor/lean-coding-agent --skill grill-with-docs-fork --skill grill-me-fork --skill grilling-fork --skill domain-modeling-fork`. If you used `--docs-dir`, delete `.agents/skill-overrides/lean-grill-with-docs.md` and its `INDEX.md` entry, then rerun setup with the same `--docs-dir`.
