# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

## Now (2026-12-05)

- **Done:** most recently, Hoshiflow's rule for a changed decision, synced at 3bfde7f (T-13); the type scale of six steps and three spacing tokens (F-4, `docs/specs/type-scale.md`); and Node 26 with TypeScript 6 (T-11). Every finished backlog row is in `docs/archive/BACKLOG-DONE.md`, and this block's Done list up to 2026-12-05 in `docs/archive/ROADMAP-DONE.md`.
- **Next:** the monthly check in early January 2027; meanwhile the owner writes each case study's role, problem and outcome in the editor (F-8). The open backlog rows wait on their own events: T-17 on `typescript-eslint` supporting TypeScript 7, F-5 on Next scrolling before React captures a new page (`docs/BACKLOG.md`).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-04. The production audit found nothing at high, and every Next.js advisory published so far is fixed in 16.4.5 or earlier, so 16.4.6 was safe. Next.js and `eslint-config-next` went to 16.5.0, and the other packages to the newest version their range allows; `@types/node` 26 came with Node 26 (T-11), and TypeScript 7 waits (T-17). Tally since the first merge (2026-11-14): 35 merged pull requests; 1 sent back with corrections (PR #32, 6 problems; the "Owner's review" line started with PR #26); 0 reverts; 0 flaky tests filed.
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): 2026-12-05, Claude Opus 5.5, after the Hoshiflow sync at 3bfde7f: 12 full, 0 partial, 0 miss (2026-12-04: 10 full, 2 partial). Of its 8 defects, 4 are fixed (a stale `@types/node` note here, where the editor's variables live and the settings sentence in `docs/CONTEXT.md`, a spec's Updated date) and 4 stay: the "Now" block's long Done list (the owner's call), the run's own pre-sync copy of `WORKFLOW.md` (a fresh session loads the synced one), no local rerun in CI's image (the CI trace shows the failure), and no `.env.example` (the kit only says what may be committed; `README.md` lists the variables).