# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-11)

- **Done** (latest three): T-25's screenshots, which close it: filled screens only (the owner's pick), so Hoshikopi's gallery is retaken from the live site where its pictures exist or where it has none, Hoshimono's gallery screens with stand-in photo panels give way to Where we deliver and Help (its cover keeps them, as no product has a photo yet), Hoshiask's cover has its phone screen, and no phone shot shows twice (audit F-08); T-25's copy: the rewrites the audit proposed, with every claim that has no source taken out, a home page link preview that says who, where and what, Hoshiask's fact sheet checked again, and the client names in Experience cleared by iOne (audit SLOP-1 to SLOP-13, SYNC-9, SYNC-12 to SYNC-14, SECURITY-8, DOCS-10); T-25's design fixes: the moon stays beside the headline on wide screens, text links change on hover, the band's stars keep off the text, How it fits together drops its cards, and the footer's links drop their caps (audit UX-6, UX-7, UX-12 to UX-14). Older work: finished backlog rows are in `docs/archive/BACKLOG-DONE.md`, and earlier Done lists of this block are in `docs/archive/ROADMAP-DONE.md`.
- **Next:** the rest of the audit of 2026-12-05 in `docs/BACKLOG.md`: the iOne Helpdesk shot, which the owner recaptures (T-37), and the open choices of F-9's ideas in T-29; the owner picks which of the developer-portfolio research's ten ideas left to build (F-9, `docs/research/developer-portfolios.md`); the monthly check in early January 2027; meanwhile the owner fills each case study's "My role", "The problem" and "Outcome and what I learned" in the editor (the fields came with F-8, `docs/specs/case-study-redesign.md`). T-17, F-5, T-32 to T-34, T-36 and T-38 wait on the events in their rows (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04.
  - Audit: nothing at high in production. Every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe.
  - Updates: Next.js and `eslint-config-next` to 16.5.0, and the other packages to the newest version their range allows. `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17).
  - Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): last run 2026-12-08, by Claude Opus 5.5, a fresh agent on `feature/hoshiflow-audit-fixes`, after the Hoshiflow sync at 776f6bb (merged as 3b892a3, the same files).
  - Result: 12 full, 0 partial, 0 miss (2026-12-06: 12 full).
  - Its defects, each fixed or kept with a reason, are listed in that branch's pull request.