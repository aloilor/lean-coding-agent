---
"lean-coding-agent": major
---

Remove agent lessons. Setup no longer creates `.agents/lessons/`, and the baseline `AGENTS.md` no longer reads `.agents/lessons/LESSONS.md` or offers to create lessons. When you correct the agent, it now suggests updating the file that owns the behavior: a prompt, workflow, skill override, or `docs/conventions/` file. The baseline also gains a **Discuss Before Acting** principle: questions and floated suggestions are treated as discussion unless implementation is clearly authorized.

Upgrading: rerun setup to refresh `AGENTS.md`. Existing `.agents/lessons/` folders are left in place but no longer read; move any rules worth keeping into `docs/conventions/`, then delete the folder.
