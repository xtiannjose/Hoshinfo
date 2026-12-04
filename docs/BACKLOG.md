# Backlog

Deferred work and ideas, each with an ID: `T-` a technical follow-up, `F-` a feature idea. A Done or Dropped row moves to `docs/archive/BACKLOG-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1).

| ID | Item | When | Status |
| --- | --- | --- | --- |
| T-11 | Two major updates the monthly check of 2026-12-04 left out. `@types/node` 26 describes Node 26, while the site runs on Node 24 (`engines` in `package.json`), so it moves with the Node version. TypeScript 7 (the native compiler) breaks ESLint unless TypeScript 6 stays installed beside it for `typescript-eslint` (`node_modules/next/dist/docs/app/api-reference/config/eslint.md`, line 249), a stack change | `@types/node` with the next Node version; TypeScript 7 once `typescript-eslint` supports it natively | Open |
| T-12 | Lighthouse's simulated slow phone puts the home page's largest paint (the moon) at about 3.5 s. What holds it back is the JavaScript requested before the moon paints (about 180 kB in the simulation), not the moon, the font or the CSS: on 2026-12-04, dropping the font preload and inlining the CSS each left it within 70 ms (T-10). The home page's median was 0.93 against the 0.85 budget on PR #36, so nothing needs to change while the budget holds | If CI's Lighthouse job fails on the home page | Open |