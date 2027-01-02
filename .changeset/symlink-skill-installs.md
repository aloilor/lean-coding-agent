---
"lean-coding-agent": patch
---

Setup now works in projects that install skills as symlinks. Before, running the script through a symlinked `.claude/skills/` folder exited without doing anything, and setup replaced symlinked skills with copies. Setup now keeps each skill it installs in `.agents/skills/` and links to it from `.claude/skills/`. Rerun setup to replace the copies from earlier versions with symlinks. Local edits inside those copied skill folders are lost, as on every rerun.
