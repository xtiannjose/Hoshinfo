# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-28)

- **Where it stands:** the site is built and live. Every idea the owner picked from the two research notes is done, the last four with PR #75 (`docs/specs/last-portfolio-ideas.md`), the audit of 2026-12-05 is done but for T-33, T-34 and T-37, and the home page's JavaScript holds its 190 kB budget (T-39: 183.90 kB in kB of 1,024 bytes, as `docs/specs/lighter-home-page-js.md` now counts them, with the client components' icons drawn by the server). Since then the editor's sign-in is guarded (T-32, PR #82), a daily workflow checks Next.js's advisories (PR #83, `docs/specs/next-advisory-check.md`), and the screenshots are out of the server functions (T-42, PR #86). `docs/SITE.md` describes the whole site and `docs/specs/live-editor.md` the editor, both drafts. What is left is the owner's content, the monthly check, and backlog rows that wait on an event. Finished work: each backlog row in `docs/archive/BACKLOG-DONE.md`, and this block's Done list until 2026-12-05 in `docs/archive/ROADMAP-DONE.md`.
- **Next, the owner's:** answer the open questions in `docs/SITE.md` (section 10) and `docs/specs/live-editor.md` (section 8), and approve the spec; fill each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`); recapture the iOne Helpdesk shot (T-37) and the Hoshimono cover with product photos (T-40).
- **Then:** T-43 (the edit pencils open "Not found" on the live site) and T-44 (the editor's missing tests), any time; the monthly check in early January 2027, which also runs the checks in T-17, F-5 and T-34. T-33, T-36, T-38 and T-41 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-16, early, for Next.js's security release of 2026-12-15.
  - Audit: `npm audit` found nothing, as it lags Next.js's own advisories by days. Next.js published eight on 2026-12-15 (five high, three moderate, none critical), all fixed in 16.5.2.
  - Updates: Next.js and `eslint-config-next` to 16.5.2, and the other packages to the newest version their range allows, with Playwright 1.66.0 and CI's image at its tag and digest (ADR-0005). TypeScript 7 still waits (T-17).
  - Release checks: T-17, F-5, T-32 and T-34 still wait. `typescript-eslint` 8.76.0 and `eslint-config-next` 16.5.2 stop below TypeScript 6.1; Next 16.5.2 still scrolls in `InnerScrollHandler`'s `useLayoutEffect`; `@keystatic/core` 0.6.10 is still the latest, with #1676 open; the three lint plugins still stop at eslint 9.
  - Tally since the first merge (2026-11-14): 80 merged pull requests before this check's; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 5 flaky test rows filed (T-14 and T-15 from CI on 2026-12-04, after the last tally; T-36; T-38; and T-41 from this check's browser run).
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): last run 2026-12-14, by Claude Opus 5.5, a fresh agent on `feature/f9-last-ideas`, before the docs clean-up on `feature/docs-final-cleanup`.
  - Result: 11 full, 1 partial (question 1: the Now block left out T-39), 0 miss (2026-12-08: 12 full).
  - Its defects, each fixed or kept with a reason, are listed in the pull request of `feature/docs-final-cleanup`.