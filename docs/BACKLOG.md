# Backlog

Deferred work and ideas, each with an ID: `T-` a technical follow-up, `F-` a feature idea. A Done or Dropped row moves to `docs/archive/BACKLOG-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

| ID | Item | When | Status |
| --- | --- | --- | --- |
| T-1 | A secret scan before every push (Gitleaks, as in the owner's other projects): a git hook needs a dependency such as Husky, so it starts with a decision; a CI job alone would catch a secret only after it reached GitHub, which matters more in a public repository | When the owner decides | Open |
| T-2 | A unit-test runner for the logic in `src/` (the content reader, the theme clock), so testing rule 1 holds without a browser: a new dev dependency, so it starts with a decision | With the next logic change | Open |
| T-3 | The repository allows merge commits only (GitHub, Settings, General, Pull Requests: untick "Allow squash merging" and "Allow rebase merging"), as `docs/workflow/WORKFLOW.md` section 4, step 6 says: an owner step | When the owner has a minute | Open |