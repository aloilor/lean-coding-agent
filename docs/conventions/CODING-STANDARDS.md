# Coding standards

## Setup script

- **Install, don't document.** When asked to install tooling in set-up projects, make the setup script perform the installation and create any required project files. Bridge layout differences in the script and verify the generated target files. Write documentation-only behavior only when asked.
- **Managed ignore rules.** A `.gitignore` rule meant for set-up projects belongs in the setup script's managed ignore list, not only in this repo's root `.gitignore`, which is not copied into targets. Verify setup writes the entry to a target project.
- **Test structural changes.** When setup adds, removes, moves, or alters a managed file or directory, add or update a test in `tests/` that proves the new structure, including rerun behavior where ownership or idempotency matters. Rerun `node --test` before finishing.

## Skills

- **Description is not body.** The frontmatter `description` says when to use the skill. The body must not repeat it, and starts with what the agent does.

## Documentation

- **Clickable indexes.** When a README acts as an index, link each referenced file instead of listing plain filenames.
