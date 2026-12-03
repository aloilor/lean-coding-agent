# Unit Brief

Fill one brief per Work Unit and send it as the worker's whole prompt. Replace
every placeholder; keep the rules and the handoff format verbatim.

```markdown
Use the `implement` skill in Swarm Unit Mode.

Goal: <the plan's objective in one or two sentences>
Plan: <path to the approved plan>
Unit: <U-n>, wave <n> of <total>
Acceptance criteria: <IDs and their criteria, copied from the plan>
Owned files: <every path this unit may create or edit>
Contracts: <Interfaces And Contracts entries this unit implements or uses>
Earlier waves: <files and contracts from earlier waves this unit relies on, or None>
Verification: <the unit's command and expected result>

Rules:
- Create or edit only the owned files. Read anything else.
- Other workers are editing other files in this working tree right now. Do not
  revert, format, or touch their changes.
- Do not commit, stage, or stash.
- Run only this unit's verification, not the full suite.
- Do not write an implementation report; return the handoff below.
- If the work needs a file outside the owned set or a decision the plan does
  not make, stop and return BLOCKED.

End with this handoff and nothing after it:

Status: PASS | FAIL | BLOCKED
Changed files: <paths>
Acceptance criteria: <ID — Done / Partial / Not done — evidence>
Test-first evidence: <RED assertion observed, GREEN result, refactor; or a named exemption>
Verification: <command — result>
Deviations or blockers: <what and why, or None>
```
