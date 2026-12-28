# Project context

This project's part of the instructions: what the code cannot tell you, and what it adds to the way of working in `docs/workflow/WORKFLOW.md`. Every session loads both files. Terms in **bold** are defined in `docs/GLOSSARY.md`. The setup steps, where the screenshots come from, and the editor's one-time GitHub setup are in `README.md`.

## 1. Project overview

Christian Jose's portfolio at https://www.cjose.dev: the Hoshi projects (Hoshikopi, Hoshimono, Hoshiask) with screenshots and short case studies, and the work built at iOne Resources, shown without links to the code, which is private. The repository is public: nothing private goes into it (no real people's details, secrets, or text from private repositories beyond what a case study shows, and no client names beyond the public-sector projects and the tools named in Experience, which iOne cleared, the owner confirmed on 2026-12-11). The whole site, page by page, is described in `docs/SITE.md`.

- **Content** is JSON in `content/` and screenshots in `public/shots/`, edited in the **Editor** (Keystatic, `/keystatic`) or by hand.
- **Not built, on purpose:** no database, no forms, no analytics; every page is prerendered.

## 2. Tech stack

Next.js 16.5 with Cache Components (`next.config.ts`), React 19, TypeScript, Tailwind CSS 4, Roboto Flex with its width and grade axes (`docs/adr/0007-roboto-flex-width-and-grade.md`, served by `next/font/google`) and Phosphor icons, CSS for animation (`docs/specs/lighter-home-page-js.md`), and Keystatic as the editor. Node 26 (`engines` in `package.json`). The versions are in `package.json`. Read the guide in `node_modules/next/dist/docs/` before relying on a Next.js API (`AGENTS.md`).

## 3. Environments and deployment

| | This computer | Live |
| --- | --- | --- |
| Address | http://localhost:3000 (`npm run dev`); the editor at http://127.0.0.1:3000/keystatic | https://www.cjose.dev (Vercel redirects `cjose.dev` there, so `url` in `content/site.json` names www, T-18), the editor at `/keystatic` |
| Built from | the working tree | `main`, by Vercel |
| Editor saves | files in `content/` and `public/shots/`, committed like any change | a commit to `main` per save |

The **host** is Vercel. Its Deployment Checks are on (Settings, Build and Deployment, Deployment Checks; confirmed 2026-12-03), so a production deploy, editor saves included, goes live only after CI's "Lint, build and browser tests" job passes; a failing one stays built but unpublished, and Force Promote overrides that. The site needs no settings; the live editor needs the four Keystatic variables, which live in the Vercel project, never in git (a git-ignored `.env` holds them only during the editor's one-time setup, `README.md`).

A bad deploy goes back first, with this owner step (agents have no Vercel access; the labels are from https://vercel.com/docs/instant-rollback), then a revert pull request (`docs/workflow/WORKFLOW.md` section 4, step 9):
1. In Vercel, open the project's overview page and click **Instant Rollback** on the Production Deployment tile.
2. The dialog shows the current production deployment and the one to go back to: the previous production deployment, or on a Pro plan any earlier one through **Choose another deployment**. Pick the last one made before the bad merge (`git log --first-parent --oneline main` lists the merges in order), click **Continue**, then **Confirm Rollback**. If that deployment also holds the bad merge (something deployed after it, such as an editor save) and the dialog offers nothing older, skip the rollback and go straight to the revert pull request.
3. It worked when Vercel confirms the rollback, the tile marks the rolled-back commit and shows a **Manage** button, and https://www.cjose.dev serves the older version.
4. From now on Vercel promotes no new production deploy, so neither the revert nor an editor save goes live by itself. Once the revert is merged, click **Manage** on the same tile, select the newest deployment of `main` (it holds the revert and any editor save since), and click **Confirm**. The site then serves it, and new deploys go live after CI again.

## 4. Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | The site at http://localhost:3000 |
| `npm run qa` | The **check command**, before every commit: lint, the docs checks (`check:docs`), the content check (`check:content`, `src/content/files.check.ts`), the unit tests (`test:unit`, Node's runner on `src/**/*.test.ts`), the production build (which type-checks), and `npm audit --omit=dev` at high (the production dependencies) |
| `npm run qa:full` | The **full check**: `qa` plus `npm run test:e2e` (Playwright on the build; first time `npx playwright install chromium webkit`, as the `iphone` and desktop `webkit` projects run WebKit), then `npm run test:bots` (`e2e/bots.mjs`: every page as a link-preview bot, with `public/shots` hidden as on Vercel, T-42) |

CI also runs Lighthouse (mobile) on the home page and the first case study in the content's order against the budgets in `lighthouserc.mjs`.

## 5. Folder structure

`src/app/(site)/` the pages; `src/app/keystatic/` and `src/app/api/keystatic/` the editor; `src/content/index.ts` how pages read the content; `src/proxy.ts` a real 404 for unknown case studies; `content/` the JSON; `public/shots/<address>/` the screenshots; `e2e/` the Playwright checks; `docs/facts/` where the numbers on the site come from. `README.md`, "Where things are", maps each piece of content to its file.

## 6. Guardrails

CI (`.github/workflows/ci.yml`): lint, the docs checks, the content check, the unit tests, the build, the Playwright checks and the bot check (`npm run test:bots`) in one job, run in Playwright's own Docker image (ADR-0005), which Vercel's Deployment Checks wait on, on every pull request and every push to `main`, editor saves included; Lighthouse in a second job, against the budgets in `lighthouserc.mjs`, with its reports kept 7 days as the run's `lighthouse` artifact. Actions are pinned to commits, and GitHub refuses a workflow whose actions are not; a ruleset on `main` blocks force pushes and deletion (GitHub settings, 2026-12-08, T-19). Dependabot proposes the actions' updates monthly, and npm security fixes as advisories land (npm version updates come from the monthly check). Next.js's own advisories reach GitHub's advisory database, which npm audit and Dependabot read, days late, so a daily workflow (`.github/workflows/next-advisories.yml`, `docs/specs/next-advisory-check.md`) fails when one names a fix newer than the installed `next`, and GitHub emails the owner about the failed run; GitHub turns that schedule off after 60 days with no activity in the repository, with an email first. A pre-push hook in `.githooks/` runs Gitleaks on the whole history, and the CI job runs the same scan first (ADR-0003).

## 7. Coding conventions

- Components are Server Components; `"use client"` only on the smallest part that needs state, effects or a browser API. Icons come from `@phosphor-icons/react/ssr`, drawn by a server component and passed to a client one as a prop, as each icon carries all six of its weights; a lint rule (`iconRule` in `eslint.config.mjs`) refuses any Phosphor import in a client component (T-39).
- Colours, the type scale, the spacing tokens and motion live in `src/app/globals.css`: six text sizes (`text-display` to `text-label`, a lint rule refuses any other in a class name), three large gaps (`section`, `group`, `row`), one motion curve, and every animation respects `prefers-reduced-motion` (`docs/specs/type-scale.md`).
- The Content Security Policy is in `next.config.ts`; its comments say why each rule is there.

## 8. Content rules

- Screenshots show only fictional demo data: no real names, phone numbers or addresses. Desktop shots are 1440x900 at 2x, phone shots 390 or 412 px wide at 2x.
- Every number on the site (test counts, versions, decisions) has its source in `docs/facts/`.
- Every image has alt text; one `<h1>` per page, headings in order; WCAG 2.2 AA in Day and Night (the axe checks in `e2e/`).

## 9. Additions to the workflow

What this project adds to `docs/workflow/WORKFLOW.md`, by its sections:
- **1 and 6, editor saves:** a save in the live editor commits content to `main` directly. It is the one exception to the branch and pull request rules (section 4, steps 4 to 6); CI still runs on it, and the deploy waits for CI.
- **2, testing:** unit tests run on Node's own runner (`node --test`, ADR-0004, whose Node 24 is now 26 since T-11; the choice holds), as `*.test.ts` next to the code in `src/`; they fake `fs` with `mock.method`, and run browser scripts such as the theme clock in `node:vm`. Logic with a branch gets one; what needs a page (layout, axe, headers) stays in the Playwright checks in `e2e/`. A new content rule (rule 3) gets its check in `src/content/files.check.ts` (`check:content`, in the check command), which reads the real `content/` on purpose and runs every entry through the editor's own rules (Keystatic's reader); a rule that needs a page stays in `e2e/site.spec.ts`. Playwright's server has `public/shots`, so `e2e/bots.mjs` checks the pages Vercel renders on request without them (T-42). The browser checks cover every page at four widths, the 404 pages, axe in both themes, the theme clock and the security headers; each feature's own checks are named in `e2e/site.spec.ts`. No visual tests, and no mail settings (rule 6). CI runs them with no retries (`playwright.config.ts`). A check that fails only in CI: download the run's `playwright-report` artifact (`gh run download <run-id> -n playwright-report`) and open the trace with `npx playwright show-trace <trace.zip>`, then rerun on the build with `npm run build` and `npx playwright test --trace on`.
- **3, security:** the site takes no personal data (it has no forms; the email link is `mailto:`). The security headers are in `next.config.ts`, except HSTS: Vercel sends it (`Strict-Transport-Security: max-age=63072000`, two years, seen live on 2026-12-06), no file here sets it and no check covers it, so a move to another host drops it. Gitleaks scans for secrets before every push (`.githooks/pre-push`, turned on once per clone, `README.md`) and again in CI, and GitHub's push protection is on (ADR-0003). `.claude/settings.json` keeps the `.env` files and `.vercel/` (its paths start with `/`, the project root) from Claude Code's file tools and from the shell commands it recognizes as file commands (`cat`, `head`, `tail`, `sed`, `tee`), but it does not block a recursive `grep` or a script, and Windows has no sandbox. The rule is therefore the agent's own: it never reads or prints a `.env` file from a shell. Once the variables are in Vercel, any `.env` that holds values is deleted (`README.md`, setup step 6).
- **4, how to work:** the framework of step 8 is Next.js (`npm outdated next`, `npm audit --omit=dev`, `gh api repos/vercel/next.js/security-advisories`; between monthly checks, section 6's daily workflow is how a security release is noticed), and step 8 also runs the monthly checks in the When column of the backlog rows that wait on a release (T-17, F-5, T-34); when `@playwright/test` moves, the image tag and digest in `.github/workflows/ci.yml` move with it (ADR-0005); there is no external-link check, and `check:docs` checks the paths the repository names under the folders in `pathRoots` (`docs/workflow.json`), the installed packages' among them; it leaves replaced decisions and the folders in `skipDirs` unread (`docs/workflow/checks/config.mjs`), and this project's own settings (`pathRoots`, `notInRepo`, `linksSkip`) are in `docs/workflow.json`. Errors are written in the build's output, CI's log and its `playwright-report` artifact (kept 7 days), and Vercel's build and runtime logs. Pull requests merge as merge commits only, and merged branches delete themselves (GitHub settings, 2026-12-03). The backup is the GitHub repository.
- **6, ask first:** the live editor's GitHub App and the Vercel project are the owner's; their steps are in `README.md`. The hosting doc that section 6 names is section 3 of this file, with `README.md`, "Deploy".

## 10. Gotchas

- **Keystatic** names screenshot files after their place in the form (`gallery/2/image.png`), so reordering screenshots renames their files.
- **The editor's GitHub sign-in** returns to http://127.0.0.1:3000, not localhost. The dev server accepts it because `npm run dev` starts on that address, and Next trusts the address it starts on besides localhost (`blockCrossSiteDEV` in `node_modules/next/dist/server/lib/router-utils/block-cross-site-dev.js`), so `next.config.ts` needs no `allowedDevOrigins`. Start the sign-in there too, not at localhost: the cookie that proves a sign-in started here stays on the address it started from, so a sign-in started at localhost is refused on its return (`src/app/api/keystatic/github-guard.ts`, T-32). After installing the GitHub App, the return is refused the same way; sign in again from `/keystatic`.
- **`npm run dev` answers only on this computer** (`-H 127.0.0.1` in `package.json`): in development the editor writes `content/` and `public/shots/` through an API with no sign-in (audit SECURITY-5). To look at the site from a phone on the same network, use `npm run build` and `npm run start`, which listen on every address; that is for viewing only, as the build's editor uses GitHub and needs the four Keystatic variables, which live in Vercel.
- **Content ships with the server functions** through `outputFileTracingIncludes` (`./content/**/*.json`, `next.config.ts`): pages read it with `fs`, so content kept outside `content/`, or not as JSON, is missing on Vercel. The screenshots do not ship with them (`outputFileTracingExcludes`, T-42), as the CDN serves them: a page that renders on request there, as every page does for a link-preview bot, takes their sizes from `SHOT_SIZES`, which `next.config.ts` reads during the build.
- **The pages read `content/` with `fs.readFileSync`** (`src/content/index.ts`), not with Keystatic's reader (`@keystatic/core/reader`), whose reads return promises (`node_modules/@keystatic/core/dist/declarations/src/reader/generic.d.ts`). Cache Components prerenders sync reads with no `"use cache"` (`node_modules/next/dist/docs/app/getting-started/caching.md`, "Predictable values"), and in development each request reads the files again, so a save shows on refresh (commit `a6c48d6`). The reader checks the same files against the editor's rules in `check:content` (`src/content/files.check.ts`).
- **Cache Components:** a prerendered page fails the build if it calls `new Date()`, `Date.now()` or `Math.random()` while it renders (`node_modules/next/dist/docs/app/guides/migrating-to-cache-components.md`, "Adopting incrementally", step 3), so the theme clock runs in the browser.
- **A replaced screenshot still shows the old one on this computer:** Next caches optimised images in `.next/cache/images` by address, width and quality, not by the file's contents (`node_modules/next/dist/server/image-optimizer.js`, `getCacheKey`). Delete that folder after replacing a file under `public/shots/`; Vercel builds without the cache.
- **Playwright reuses a server already running** on port 3000 outside CI (`reuseExistingServer`, `playwright.config.ts`): stop `npm run dev` before `npm run test:e2e`, or the checks run against the dev server instead of the build.

## 11. Map of the docs

- `docs/SITE.md` (what the site is, page by page), `docs/ROADMAP.md` (where things stand), `docs/BACKLOG.md` (deferred work), `docs/adr/` (decisions), `docs/specs/` (specs and briefs), `docs/research/` (research notes, each with its sources), `docs/GLOSSARY.md` (one name for each thing), `docs/PROMPTS.md` (this project's docs-check questions and review search), `docs/facts/` (the sources of the site's numbers), `docs/archive/` (finished work).
