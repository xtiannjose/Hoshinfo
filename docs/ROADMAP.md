# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-06)

- **Done:** most recently, one address for the site, https://www.cjose.dev (T-18); Hoshiflow's rule for a changed decision, synced at 3bfde7f (T-13); and the type scale of six steps and three spacing tokens (F-4, `docs/specs/type-scale.md`). Every finished backlog row is in `docs/archive/BACKLOG-DONE.md`, and this block's earlier Done lists are in `docs/archive/ROADMAP-DONE.md`.
- **Next:** the owner checks that the live editor's GitHub App lists the www callback (the owner step after the six steps of "One-time GitHub setup for the live editor", `README.md`); the owner picks which ideas of the developer-portfolio research to build (F-9, `docs/research/developer-portfolios.md`); the monthly check in early January 2027; meanwhile the owner fills each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`). T-17 and F-5 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04. The production audit found nothing at high, and every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe. Next.js and `eslint-config-next` went to 16.5.0, and the other packages to the newest version their range allows; `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17). Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): 2026-12-06, Claude Opus 5.5, a fresh agent on `feature/docs-after-t18`: 12 full, 0 partial, 0 miss (2026-12-05: 12 full). Its defects, each fixed or kept with a reason, are listed in that branch's pull request.