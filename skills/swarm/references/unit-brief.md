# Unit Brief

Fill one brief per Work Unit and send it as the worker's whole prompt. Replace
every placeholder; keep the rules verbatim. For a `Single unit` plan, use
`Unit: U-1, wave 1 of 1`, list every acceptance criterion, write
`Owned files: any file the approved plan's scope needs`, and drop the rule about
other workers.

If the plan is a refactor, meaning it lists Target smells, add
`Also use the no-mercy-refactor skill.` as a second line, right after the first line.

For a review's Work Unit, end the first line with `in Swarm Unit Mode and Review Fix Mode.`, add `Review: <path to the review file>`, and replace
Acceptance criteria with `Findings: <the unit's finding IDs>`. A `Single unit`
fix owns any file its findings need.

```markdown
Use the `implement` skill in Swarm Unit Mode.

Working folder: <absolute path of the checkout that holds the plan's changes>
Goal: <the plan's objective in one or two sentences>
Plan: <path to the approved plan>
Unit: <U-n>, wave <n> of <total>
Acceptance criteria: <IDs and their criteria, copied from the plan>
Owned files: <every path this unit may create or edit>
Contracts: <Interfaces And Contracts entries this unit implements or uses>
Earlier waves: <files and contracts from earlier waves this unit relies on, or None>
Verification: <the unit's command and expected result>

Rules:
- Start every shell command with cd to the working folder, and use absolute paths
  inside it for every file.
- Create or edit only the owned files. Read anything else.
- Other workers are editing other files in this working tree right now. Do not
  revert, format, or touch their changes.
- Do not commit, stage, or stash.
- If the work needs a file outside the owned set or a decision the plan does
  not make, stop and return BLOCKED.

End with the `implement` handoff and nothing after it.
```
