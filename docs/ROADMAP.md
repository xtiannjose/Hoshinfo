# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-08)

- **Done** (latest three): the audit's Hoshiflow changes, synced at 3b892a3: the checks follow paths into the source and installed packages, a decision cited by path and the hooks' folder; a built brief binds like a spec, and its checks cite their tests; the limits on subagents live in the workflow (T-28); the repository's GitHub settings from the audit: its website link, a ruleset that keeps `main` from a force push or deletion, and actions pinned by SHA (T-19); audit batch 8 with the docs fixes left from batch 1 (T-26, T-27): dead code and repeated rules gone, the theme switch shows the theme in force, the 404 page no longer ships with every page, ADR-0007 records the font's axes, README and CONTEXT keep one home per fact, a click to another page lands at its top with the right header (T-30), and Lighthouse measures the first case study in the content (T-31). Older work: finished backlog rows are in `docs/archive/BACKLOG-DONE.md`, and earlier Done lists of this block are in `docs/archive/ROADMAP-DONE.md`.
- **Next:** the rest of the audit of 2026-12-05 in `docs/BACKLOG.md`: the owner's calls left in T-25 (each its own small pull request) and the open choices of F-9's ideas in T-29; the owner picks which ideas of the developer-portfolio research to build (F-9, `docs/research/developer-portfolios.md`); the monthly check in early January 2027; meanwhile the owner fills each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`). T-17, F-5 and T-32 to T-34 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04.
  - Audit: nothing at high in production. Every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe.
  - Updates: Next.js and `eslint-config-next` to 16.5.0, and the other packages to the newest version their range allows. `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17).
  - Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): last run 2026-12-08, by Claude Opus 5.5, a fresh agent on `feature/hoshiflow-audit-fixes`, after the Hoshiflow sync at 776f6bb (merged as 3b892a3, the same files).
  - Result: 12 full, 0 partial, 0 miss (2026-12-06: 12 full).
  - Its defects, each fixed or kept with a reason, are listed in that branch's pull request.