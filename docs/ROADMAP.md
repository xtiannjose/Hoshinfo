# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-04)

- **Done:** the way of working comes from Hoshiflow, the owner's workflow kit (`docs/workflow/`), with this project's part in `docs/CONTEXT.md`; the first docs check ran and its defects are fixed or filed. The editorial redesign is live (PR #32, `docs/specs/editorial-redesign.md`, ADR-0002), `simple-icons` is gone (PR #33), pull requests merge as merge commits only (T-3), Deployment Checks are confirmed on, Claude's settings are hardened (T-6), the owner's standing yes to Claude is in `CLAUDE.md` (T-7), and the first monthly check ran, with Next.js 16.5.0. The owner's three decisions of 2026-12-04 are in: Gitleaks before every push and in CI (T-1, ADR-0003), the experience numbers' source (T-8, `docs/facts/experience.md`), and the unused editor fields gone (T-9). Unit tests run on Node's own runner (T-2, ADR-0004), and the CSS is inlined for a faster first paint (T-10). The workflow kit is synced at Hoshiflow 8934aef, with the docs check's five fixes (T-4).
- **Next:** the monthly check in early January 2027. The open backlog rows wait on their own events: T-11 on `typescript-eslint` and the next Node version, T-12 on a failed Lighthouse budget (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04. The production audit found nothing at high, and every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe. Next.js and `eslint-config-next` went to 16.5.0, and the other packages to the newest version their range allows; TypeScript 7 and `@types/node` 26 wait (T-11). Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): 2026-12-03, Claude Opus 5.5: 6 full, 6 partial, 0 miss. Its 17 defects were fixed in the docs, tests and settings, or filed as T-4 to T-7.