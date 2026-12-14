---
"lean-coding-agent": patch
---

Plans no longer run the full test suite locally. `plan` now defines Broader checks as the cheapest checks that catch breakage between units or outside the changed files, such as typecheck, lint, build, and the affected modules' test suites. It never lists the full suite, which is left to CI. Workflows also stop repeating checks: implementers run focused tests, `swarm` runs Broader checks once per round, the reviewer relies on the recorded results, and closeout no longer runs checks.
