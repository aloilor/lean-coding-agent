---
"lean-coding-agent": minor
---

Setup now creates `docs/tasks/`, a task tracker made of Markdown files. Each task is one `TASK-NNN-<name>.md` file, and `docs/tasks/BOARD.md` lists tasks under In progress, To do, Backlog, and Done. The files of finished tasks move to `docs/tasks/done/`, and the board keeps the 10 most recent. You can start a workflow from a task ID, such as `/workflow-feature-development TASK-012`, and the workflow closes the task after review. To add the tracker to an existing project, update your skills and rerun setup. Setup never changes an existing README, board, or task in `docs/tasks/`.
