---
"lean-coding-agent": minor
---

Agents now skip defensive code for impossible states. The baseline `AGENTS.md` tells them not to add try/catch, null checks, or fallbacks for states no caller can produce, and to validate at system boundaries such as user input, external APIs, and files. `no-mercy-review` and `no-mercy-refactor` add the matching smell, so a review blocks on defensive code the change introduces and a refactor plan can target it. Rerun setup to update an existing project.
