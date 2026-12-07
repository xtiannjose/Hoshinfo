# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-07)

- **Done:** most recently, security hardening: a CSP on every path, a tighter one on the editor, and the dev server on this computer only (T-23, audit batch 5); browser tests that follow the content, in three browsers (T-22, audit batch 4); and the editor refusing what the site cannot use, with `check:content` in the check command (T-21, audit batch 3). Every finished backlog row is in `docs/archive/BACKLOG-DONE.md`, and this block's earlier Done lists are in `docs/archive/ROADMAP-DONE.md`.
- **Next:** the rest of the audit of 2026-12-05, batch by batch as T-19 and T-24 to T-29 in `docs/BACKLOG.md`: the owner steps in T-19, then batch 6 (T-24); the owner picks which ideas of the developer-portfolio research to build (F-9, `docs/research/developer-portfolios.md`); the monthly check in early January 2027; meanwhile the owner fills each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`). T-17, F-5 and T-32 to T-34 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04. The production audit found nothing at high, and every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe. Next.js and `eslint-config-next` went to 16.5.0, and the other packages to the newest version their range allows; `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17). Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): 2026-12-06, Claude Opus 5.5, a fresh agent on `feature/docs-after-t18`: 12 full, 0 partial, 0 miss (2026-12-05: 12 full). Its defects, each fixed or kept with a reason, are listed in that branch's pull request.