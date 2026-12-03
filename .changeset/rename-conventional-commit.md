---
"lean-coding-agent": major
---

Rename `git-conventional-commit` to `conventional-commit` and trim it to its essential rules. It now also covers failed hooks and required commit trailers.

BREAKING CHANGE: the `git-conventional-commit` skill is now `conventional-commit`. To migrate, run `npx skills remove git-conventional-commit`, then `npx skills add aloilor/lean-coding-agent --skill conventional-commit`.
