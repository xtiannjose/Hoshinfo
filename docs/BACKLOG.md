# Backlog

Deferred work and ideas, each with an ID: `T-` a technical follow-up, `F-` a feature idea. A Done or Dropped row moves to `docs/archive/BACKLOG-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

| ID | Item | When | Status |
| --- | --- | --- | --- |
| T-13 | A fix for Hoshiflow, found by the docs check of 2026-12-04: `WORKFLOW.md` section 4 (the "A changed decision" row and step 7) does not say that the owner decides a changed decision, or that citations in the files every session loads move to the new decision (the decisions check, `docs/workflow/checks/decisions.test.mjs`, enforces only the second). Made in Hoshiflow, then synced. Meanwhile: the owner decides, and the citations move in the same pull request | With the next Hoshiflow change | Open |
| T-17 | TypeScript 7. `typescript-eslint` 8.74 (2026-12-04) accepts `typescript` below 6.1, and TypeScript 7 only as 7.1 previews under the name `@typescript/native` (its peer ranges), so TypeScript 7.0 still needs Next's alias setup: TypeScript 6 installed under the name `typescript`, 7 under `@typescript/native` (`node_modules/next/dist/docs/app/api-reference/config/eslint.md`, line 249). Next's build type-checks with the `tsc` of the package named `typescript` (`node_modules/next/dist/lib/typescript/runTypeScriptCli.js`, lines 50 and 57), which would then be TypeScript 6, and nothing else here runs `tsc`, so the alias would install TypeScript 7 without using it | When `typescript-eslint` supports a stable TypeScript 7 release natively | Open |
