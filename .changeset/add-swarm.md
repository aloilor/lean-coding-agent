---
"lean-coding-agent": minor
---

Add the user-invoked `swarm` skill. After you approve a plan, `swarm` runs one `implementer` per Work Unit in parallel, wave by wave, in a shared working tree. It checks after each wave that every unit edited only its own files, runs the plan's broader checks once, and writes one report to `.agents/swarm-reports/`. It never reviews or commits. `plan` gains a Work Units section: a single unit by default, or up to 10 units that own separate files, with a justification for the split. `implement` gains a Swarm Unit Mode that returns a handoff instead of writing an implementation report. Setup now git-ignores `.agents/swarm-reports/`.
