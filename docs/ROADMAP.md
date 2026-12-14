# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-14)

- **Where it stands:** the site is built and live. Every idea the owner picked from the two research notes is done, the last four with PR #75 (`docs/specs/last-portfolio-ideas.md`), the audit of 2026-12-05 is done but for T-32 to T-34 and T-37, and the home page's JavaScript holds its 190 kB budget (T-39: 183.90 kB in kB of 1,024 bytes, as `docs/specs/lighter-home-page-js.md` now counts them, with the client components' icons drawn by the server). What is left is the owner's content, the monthly check, and backlog rows that wait on an event. Finished work: each backlog row in `docs/archive/BACKLOG-DONE.md`, and this block's Done list until 2026-12-05 in `docs/archive/ROADMAP-DONE.md`.
- **Next, the owner's:** fill each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`); recapture the iOne Helpdesk shot (T-37) and the Hoshimono cover with product photos (T-40).
- **Then:** the monthly check in early January 2027, which also runs the checks in T-17, F-5, T-32 and T-34. T-33, T-36 and T-38 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04.
  - Audit: nothing at high in production. Every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe.
  - Updates: Next.js and `eslint-config-next` to 16.5.0, and the other packages to the newest version their range allows. `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17).
  - Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): last run 2026-12-14, by Claude Opus 5.5, a fresh agent on `feature/f9-last-ideas`, before the docs clean-up on `feature/docs-final-cleanup`.
  - Result: 11 full, 1 partial (question 1: the Now block left out T-39), 0 miss (2026-12-08: 12 full).
  - Its defects, each fixed or kept with a reason, are listed in the pull request of `feature/docs-final-cleanup`.