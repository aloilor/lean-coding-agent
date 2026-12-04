---
"lean-coding-agent": patch
---

Tighten `no-mercy-refactor`: it now finishes only when every smell the plan targets is gone. Each step uses the move picked from the smell catalog instead of a partial list of refactorings. The behavior-drift traps are now language-neutral instead of JavaScript-specific. The advice to prefer tool-driven renames is gone, since coding agents usually have no such tool.
