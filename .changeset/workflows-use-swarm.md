---
"lean-coding-agent": minor
---

All three workflows now implement through `swarm`, both for the approved plan and for fixes after a failed review. On `FAIL`, `no-mercy-review` groups the blocking findings into Work Units in the review file, defaulting to one unit, and `swarm` runs them like a plan's. `swarm` accepts a single unit and runs it as one wave with one worker, without the ownership check. It no longer requires a clean working tree. It stages existing changes as a wave 0 checkpoint, so ADRs or an incident draft written during planning no longer block it. The agent can now invoke `swarm`. `swarm` no longer writes a report file under `.agents/swarm-reports/`. It ends with a chat summary that the workflow passes to the reviewer in place of the implementer's handoff. A swarm gap or `BLOCKED` unit stops the workflow before review.

The bug-fixing workflow now diagnoses before it plans, so `plan` researches and grills from the diagnostician's evidence. The workflow skills are cut to their step order, approval gates, and workflow-specific rules. What `plan`, `swarm`, `implement`, and `no-mercy-review` already say is no longer repeated. `AGENTS.md` now says to give retries, fix rounds, review passes, and follow-ups to a fresh subagent, and to resume one only when it holds state that is costly to move.
