# Spec: The editor

| | |
| --- | --- |
| Status | Approved |
| Kind | As-built (written from existing code, tests and decisions) |
| Updated | 2026-12-28 |
| Related | T-43 (the pencils' bug) and T-44 (missing tests) in `docs/BACKLOG.md`; T-21 (the editor's field rules), T-22, T-23 and T-32 in `docs/archive/BACKLOG-DONE.md`; audit SECURITY-2 to SECURITY-5; `keystatic.config.ts`, `src/editor-storage.ts` (GitHub mode or local mode), `src/app/keystatic/`, `src/app/api/keystatic/`, `src/components/edit-link.tsx`, `src/components/editor-only.tsx`, `next.config.ts` (the editor's policy); `docs/SITE.md` section 7 |

## 1. Problem and users

The owner changes the site's text and screenshots, on this computer or on the live site, without editing JSON by hand or opening a pull request for each change. Nobody else may change anything, and visitors never see the editor.

## 2. User stories

- **US-1:** As the owner on this computer, I want to edit content in a form and have it written to the files in `content/` and `public/shots/`, so that I commit it like any other change.
- **US-2:** As the owner away from this computer, I want to sign in at https://www.cjose.dev/keystatic with GitHub and save, so that a change goes live without a pull request.
- **US-3:** As the owner reading the site, I want a pencil beside each piece of content that opens its form, so that I can fix what I see without hunting for it.
- **US-4:** As the owner, I want the editor to refuse an entry that would break a page or a content rule, so that a save cannot put a broken page live.
- **US-5:** As a visitor, I want the site to show no editing controls, and the editor to stay out of search results, so that the site reads as a finished portfolio.
- **US-6:** As the owner, I want only my GitHub sign-in to save, and a link on another site to neither sign me in to someone else's account nor sign me out, so that nobody else can change the site or steer my session.

## 3. Acceptance criteria

| ID | Criterion | Story | Test |
| --- | --- | --- | --- |
| AC-1 | In development, unless `.env.local` sets `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` (EC-30), `/keystatic` saves to the files in `content/` and `public/shots/` with no sign-in (`githubStorage` in `src/editor-storage.ts`) | US-1 | manual: a save in `npm run dev` shows as a changed file in `git status` |
| AC-2 | `npm run dev` answers only on this computer, as the local editor has no sign-in | US-1, US-6 | `dev-server.test.ts` > "npm run dev listens on this computer only" (unit) |
| AC-3 | On the live site the editor uses GitHub, and each save is one commit named `Update <path>` to the branch the editor has open: `main`, unless the owner picks or is sent to another (EC-13; `node_modules/@keystatic/core/dist/keystatic-core-ui.js`, lines 1926 to 1935) | US-2 | manual, not yet seen: `main` holds no editor save so far (`git log --first-parent --grep="^Update " main` lists none on 2026-12-28); Q-2 |
| AC-4 | A save to `main` goes live only after CI's "Lint, build and browser tests" job passes (Vercel's Deployment Checks, `docs/CONTEXT.md` section 3) | US-2, US-4 | manual: the Vercel setting, confirmed 2026-12-03 |
| AC-5 | A sign-in sends GitHub a `state` and keeps it in an HttpOnly cookie that lasts an hour; a return from GitHub without that state is refused before it reaches GitHub, and a return with it signs in | US-6 | `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it for the return", "a return from GitHub without the state its sign-in set is refused, and never reaches GitHub", "a return from GitHub with the state its sign-in set signs in, and the state cookie goes" (unit); the hour: missing, T-44 |
| AC-6 | A sign-in started deep in the editor keeps Keystatic's own state, by which Keystatic reopens that page after GitHub | US-2 | `github-guard.test.ts` > "a sign-in from a page deep in the editor keeps Keystatic's own state, which reopens that page" (unit); `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form" (browser) checks the path the sign-in screen sends |
| AC-7 | An error from GitHub shows a fixed message, never text taken from the address | US-6 | `github-guard.test.ts` > "an error from GitHub shows a fixed message, never the text in the address" (unit) |
| AC-8 | A sign-out from another site is refused, however the address spells it; one from the editor's menu, a bookmark or a typed address works | US-6 | `github-guard.test.ts` > "sign-out from another site is refused, however the address spells it", "sign-out from the editor's own menu, a bookmark or a typed address still works" (unit) |
| AC-9 | The editor's other routes answer as Keystatic's do, except that `github/repo-not-found`, when its refresh fails and it falls back to the sign-in (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 527 to 532), gets AC-5's state | US-2 | `github-guard.test.ts` > "the editor's other routes answer as Keystatic does" (unit); the `repo-not-found` fallback: missing, T-44 |
| AC-10 | A deployment without the GitHub App's three secrets still builds, and its editor API answers 404 with "The editor is not set up on this deployment yet." (`src/app/api/keystatic/[...params]/route.ts`) | US-2 | missing: T-44 (CI's build has no Keystatic variables, so it is such a deployment) |
| AC-11 | The pencils are absent for visitors and present once the editor's sign-in cookie is in the browser (always in development), and each opens its own form, on this computer and on the live site | US-3, US-5 | `editor-storage.test.ts` > "a pencil links the editor's branch route in GitHub mode, and its plain route in local mode" (unit); `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form" (browser) follows one on the build to Keystatic's sign-in for its form; following a pencil while signed in, and on the live site: manual, as it needs GitHub; development: manual |
| AC-12 | The editor loads none of the site's styles | US-5 | `site.spec.ts` > "the editor answers, and loads none of the site's styles" (browser) |
| AC-13 | `robots.txt` disallows `/keystatic` and `/api/`, the sitemap leaves the editor out, and the editor's page asks not to be indexed (`src/app/keystatic/layout.tsx`) | US-5 | `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor" (browser) checks `robots.txt` and that the sitemap lists the pages; the editor's absence from the sitemap and the `noindex`: missing, T-44 |
| AC-14 | The editor has its own content security policy: the site's, plus GitHub's API, raw files and avatars and Google Fonts, and nothing else; its forms post only to this site and github.com; framing is blocked; its sign-in screen loads with nothing refused | US-6 | `site.spec.ts` > "security headers: strict policy on the site, framing blocked on the editor", "the editor's sign-in screen loads with nothing refused by its policy" (browser) |
| AC-15 | Every link field must start with `https://` (an optional one may stay empty); an address is lowercase letters, digits and hyphens; required text refuses a value of only spaces; a tagline is at most 160 characters; an Experience link is `#address`, `https://` or empty | US-4 | `editor.test.ts` > "the editor: every link must start with https://, and an optional one may stay empty", "the editor: an address is lowercase letters, digits and hyphens, as the 404 proxy expects", "the editor: required text refuses a value that is only spaces", "the editor: a tagline is at most 160 characters, so it fits the link-preview card", "the editor: an Experience link is a home page section (#address) or an https:// address, or empty" (unit); the Decision record field shares the link rule, and AC-19 checks the saved records |
| AC-16 | The check command and CI run every content file through the same rules, so a file edited by hand cannot skip them | US-4 | `files.check.ts` > "every entry passes the editor's own rules: https links, addresses, no blank text, the tagline's length" (content) |
| AC-17 | Every screenshot a field names exists under `public/shots/` at the size `docs/CONTEXT.md` section 8 asks for | US-4 | `files.check.ts` > "every screenshot exists, has the size docs/CONTEXT.md section 8 asks for, and is under public/shots" (content) |
| AC-18 | Each project and work address is used once, and none takes the name of a home page section | US-4 | `files.check.ts` > "every project and work address is used once, and none is the name of one of the home page's own sections" (content) |
| AC-19 | A Decisions item's record links into that project's own repository at a fixed commit | US-4 | `files.check.ts` > "a decision record is in the project's own repository, at a fixed commit" (content) |
| AC-20 | Each number in a case study's Facts appears in its sheet in `docs/facts/` | US-4 | `site.spec.ts` > "a case study shows its facts under the tagline, each number found in its fact sheet" (browser) |
| AC-21 | "My role", "The problem" and "Outcome and what I learned" show on a case study only once written | US-1, US-2 | `site.spec.ts` > "My role, The problem and Outcome show only once written in the editor" (browser) |
| AC-22 | A case study added in the editor needs no code change: the browser checks and the sitemap pick it up, and an address with no file answers 404 (`src/proxy.ts`). Its content still needs three edits besides its own entry: the Search description and the Selected work line, which both count the projects (`keystatic.config.ts`, lines 209 to 211), and, for any Facts, its sheet in `docs/facts/` (AC-20) | US-1, US-2 | `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor", "is a 404 with a way back" (browser) |

## 4. Edge cases

| ID | Category | Case | Expected | Test |
| --- | --- | --- | --- | --- |
| EC-1 | Empty or missing | An optional field (Live site, Facts, My role, a phone screenshot, How it fits together) is left empty | Its part of the page is left out, with no empty heading or link | `site.spec.ts` > "My role, The problem and Outcome show only once written in the editor" (browser); the others: manual |
| EC-2 | Empty or missing | A content file added by hand leaves out a list the editor always writes | It reads as an empty list, as the editor does | `index.test.ts` > "an entry written by hand without its lists reads them as empty, as the editor does" (unit) |
| EC-3 | Invalid | A link without `https://`, an address with capitals or spaces, a blank required field | The editor refuses to save, with the field's message | AC-15 |
| EC-4 | Invalid | A content file broken by hand (bad JSON, or an entry that fails the rules) | The build fails with an error that names the file | `index.test.ts` > "a broken content file names itself in the error, whether its JSON or an entry fails" (unit) |
| EC-5 | Duplicates | Two entries with one address, or an address equal to a home page section | The content check fails and names them | AC-18 |
| EC-6 | Duplicates | Two sign-ins at once, in two tabs | Both finish | `github-guard.test.ts` > "two sign-ins at once, in two tabs, both finish" (unit) |
| EC-7 | Limits | A tagline over 160 characters; a screenshot off the size rule | Refused by the editor; failed by the content check (T-37's file is the one known exception, `knownOff` in `src/content/files.check.ts`) | AC-15, AC-17 |
| EC-8 | Permissions and roles | A GitHub account without write access to the repository signs in and saves | Keystatic offers to fork the repository instead of saving (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, line 1883); nothing reaches `main` | manual: relies on GitHub |
| EC-9 | Permissions and roles | A visitor sets a cookie named `keystatic-gh-access-token` | The pencils show, as only the cookie's presence is checked (`src/components/editor-only.tsx`), but every form still needs a real GitHub sign-in | `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form" (browser) shows the pencils; the sign-in: manual |
| EC-10 | Failures | GitHub is down or slow during a save | Keystatic shows the error and commits nothing; the live site is unchanged | n/a here: Keystatic's own behaviour, not tested in this repository |
| EC-11 | Failures | A save passes the editor's rules but fails CI (a fact missing from its sheet, a screenshot off size) | The commit is on `main` but Vercel does not publish it; the next save or a pull request that fixes it publishes both (`docs/CONTEXT.md` section 3) | manual: Deployment Checks |
| EC-12 | Failures | A deployment lacks the GitHub App's secrets | The build passes and the editor's API answers 404 (AC-10) | missing: T-44 |
| EC-13 | Stale data and concurrency | A save on the live site after `main` moved (a merge, or a save from another tab) | Keystatic retries on the new head when the entry is unchanged there, and otherwise asks for a new branch instead of overwriting (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, lines 1956 to 1983), as it also does when a rule on `main` refuses the commit (lines 1948 to 1953). A save to any branch but `main` runs no CI (`.github/workflows/ci.yml` runs on pull requests and pushes to `main`) and goes live only through a pull request. Branch saves are allowed (the owner, 2026-12-28) | n/a here: Keystatic's own behaviour |
| EC-14 | Stale data and concurrency | A screenshot replaced in development still shows the old image | Delete `.next/cache/images` (`docs/CONTEXT.md` section 10); Vercel builds without that cache | manual |
| EC-15 | Stale data and concurrency | Screenshots reordered in a list | Keystatic renames their files after their new places (`docs/CONTEXT.md` section 10); the content check still finds each one | AC-17 |
| EC-16 | Time | A sign-in left at GitHub's two-factor step for over an hour | The return is refused; signing in again from `/keystatic` works | missing: `github-guard.ts` sets the hour (`Max-Age=3600`), but no test checks it; T-44 |
| EC-17 | Time | The GitHub access token expires during a session | Keystatic renews it with its refresh token (`github/refresh-token`, `node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, line 355) | n/a here: Keystatic's own behaviour |
| EC-18 | Devices and access | The owner edits from a phone | Not supported: a non-goal (section 7) | n/a: a non-goal |
| EC-19 | Devices and access | A keyboard or screen reader user meets a pencil | Each pencil is a link with a label naming its content ("Edit experience") | `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form" (browser) finds it by that name |
| EC-20 | Devices and access | No JavaScript | No pencils (they are drawn in the browser) and no editor (Keystatic is a browser app); the site itself still works | manual |
| EC-21 | Abuse and security | A link that carries someone else's GitHub `code`; a sign-out link on another site; an error text in the address | Each refused (AC-5, AC-7, AC-8) | AC-5, AC-7, AC-8 |
| EC-22 | Abuse and security | A script that got onto any page of the site reads the access token: Keystatic sets that cookie for the whole site and lets scripts read it (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 457 to 462) | No policy stops it leaving: a content security policy does not limit where a script navigates, and the editor's own allows GitHub's API, where the token can write. The limits are elsewhere: no outside script runs (`script-src 'self'`, AC-14), no visitor's input reaches a page (`docs/CONTEXT.md` section 1), and the GitHub App is installed on this repository alone (`README.md`, setup step 3), so the token reaches nothing else | AC-14 for the policy; the rest: manual |
| EC-23 | Abuse and security | A device on the same network reaches the development editor, which has no sign-in | `npm run dev` does not listen on the network (AC-2) | AC-2 |
| EC-24 | Abuse and security | The GitHub App's secrets | They live only in Vercel's settings, typed by the owner; a `.env` holds them only during the one-time setup (`README.md`, setup step 6; `docs/workflow/WORKFLOW.md` section 3, rule 1) | manual |
| EC-25 | Time | GitHub's access token expires (its lifetime is GitHub's `expires_in`, `node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, line 460) while the owner reads the site, not the editor | The pencils go, as they look only for that cookie (`src/components/editor-only.tsx`); Keystatic renews the token only while the editor is open, so opening `/keystatic` brings them back | manual |
| EC-26 | Abuse and security | A website open in the owner's browser while `npm run dev` runs tries to write through the local editor's API | Keystatic's local routes refuse a request without a `no-cors: 1` header (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, line 114), which a page on another site cannot send without a preflight the dev server does not grant. Not covered: a host name rebound to 127.0.0.1, as Next's own cross-site block covers only its internal paths (`node_modules/next/dist/server/lib/router-utils/block-cross-site-dev.js`, `isInternalEndpoint`) | n/a here: Keystatic's and Next's own behaviour |
| EC-27 | Abuse and security | A live save puts real personal data on the site: a real name in a screenshot, or a phone number, address or reference in Experience | No check catches it (`docs/CONTEXT.md` section 8; the Experience field's own note in `keystatic.config.ts`). The save is a public commit, and a revert leaves it in the history; taking it out of the history means rewriting `main`, which its ruleset blocks, so that is an owner step. The owner checks each screenshot and text against section 8 before a live save | manual |
| EC-28 | Stale data and concurrency | An entry's address is renamed, or the entry deleted | Links from outside to the old `/projects/<address>` answer 404, with the list of case studies; an Experience link to the old `#address` fails the browser checks, so CI holds the deploy | `site.spec.ts` > "every in-page link leads to a section that exists" (browser) for the in-page links; outside links: a non-goal (section 7) |
| EC-29 | Failures | The owner signs in somewhere other than https://www.cjose.dev/keystatic: the return from installing the GitHub App, the deployment's own `*.vercel.app` address, or a preview | The install return is refused on purpose (`src/app/api/keystatic/github-guard.ts`), and signing in again from `/keystatic` works; the `*.vercel.app` address fails at GitHub, which knows only the www callback (`README.md`, setup step 2); a preview has none of the variables, so its editor answers 404 (AC-10; setup step 4 adds them to Production only) | manual |
| EC-30 | Devices and access | `.env.local` still sets `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` after the one-time setup | Development saves become real commits to the repository, and the development-only `github/created-app` route writes `.env` (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 85 to 93); `README.md`, setup step 5, removes the line | manual |

## 5. Data and interfaces

- **Fields:** every form, field and rule is in `keystatic.config.ts`; which file each form writes, and where its content shows, is in the "Where things are" table of `README.md`. The pages read the files with `fs` (`src/content/index.ts`), and `check:content` runs each one through Keystatic's own reader (`src/content/files.check.ts`).
- **Pages:** `/keystatic` and everything under it is Keystatic's browser app (`src/app/keystatic/`), outside the site's layout.
- **Endpoints** under `/api/keystatic/` (`src/app/api/keystatic/[...params]/route.ts`, GET and POST):
  - In development, Keystatic's local routes `tree`, `blob/...` and `update`, which read and write the files on disk (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 98 to 105).
  - During the one-time GitHub setup in development, `github/created-app`, which writes the GitHub App's secrets to `.env` (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 85 to 93 and 328).
  - On the live site, the GitHub routes `github/login`, `github/oauth/callback`, `github/refresh-token`, `github/repo-not-found` and `github/logout` (same file, lines 349 to 377), each through `guardGitHubAuth` (`src/app/api/keystatic/github-guard.ts`). Saves themselves go from the browser straight to GitHub's API, not through this site.
- **Cookies:** Keystatic's `keystatic-gh-access-token` (site-wide, readable by scripts, as long as GitHub's token lasts) and `keystatic-gh-refresh-token` (HttpOnly, encrypted), both set at line 456 of the same file; the guard's `hoshinfo-gh-state-<state>` (HttpOnly, an hour, only on `/api/keystatic/github`).

## 6. Constraints

- `docs/CONTEXT.md` section 9, "1 and 6, editor saves": a live save is the one exception to the branch and pull request rules.
- `docs/CONTEXT.md` section 3: the four Keystatic variables live in the Vercel project; the deploy waits on CI.
- `docs/CONTEXT.md` section 8: the content rules a save must keep (fictional data in screenshots, sizes, every number sourced in `docs/facts/`, alt text).
- `docs/CONTEXT.md` section 10: the sign-in returns to http://127.0.0.1:3000; `npm run dev` listens only there.
- `docs/workflow/WORKFLOW.md` section 3, rules 1, 5 and 7: secrets, the security headers in one place (`next.config.ts`), and live services read-only for tests.

## 7. Non-goals

- **More than one editor, or roles.** The owner alone has write access to the repository (the owner, 2026-12-28), and GitHub's write access is the only gate.
- **A review step before a live save.** `docs/CONTEXT.md` section 9 makes editor saves the one exception to pull requests; CI and Deployment Checks are the gate.
- **Drafts or a preview of a save.** A save in development, shown on refresh, is the preview; on the live site a save publishes once CI passes.
- **Editing code, styles or the accessibility statement.** The editor edits `content/` and `public/shots/` only; the statement lives in `src/app/(site)/accessibility/page.tsx` with the checks it describes.
- **Editing from a phone** (the owner, 2026-12-28): Keystatic's interface is never checked at phone widths.
- **Redirects for a renamed or deleted case study** (the owner, 2026-12-28): its old address answers 404 with the list of case studies (EC-28).
- **Fixing Keystatic itself.** Its sign-in gaps are closed around its handler, not inside it, until a release closes them (T-32, `src/app/api/keystatic/github-guard.ts`).

## 8. Open questions

| ID | Question | Who answers | Outcome |
| --- | --- | --- | --- |
| Q-1 | Will anyone besides the owner ever get write access to the repository? Today any account with write access can save | Owner | Answered 2026-12-28: owner only; a collaborator would be a change to this spec (section 7) |
| Q-2 | The live editor has never saved to `main`. Should the owner make a first live save (a one-word change, then its revert) to prove AC-3 and AC-4 end to end? | Owner | Default: AC-3 stays "not yet seen" until the first real save |
| Q-3 | The missing tests are filed as T-43 (following a pencil, with its fix) and T-44 (the rest). Should they be written before this spec is approved, or after? | Owner | Answered 2026-12-28: after approval (T-43, T-44) |
| Q-4 | Should editing from a phone work? | Owner | Answered 2026-12-28: no, a non-goal (section 7) |
| Q-5 | Should live saves to a branch other than `main` be allowed? They run no CI and go live only through a pull request (EC-13) | Owner | Answered 2026-12-28: allowed; such a branch goes live only through a pull request (EC-13) |
| Q-6 | Should a renamed case study's old address lead to the new one? | Owner | Answered 2026-12-28: no, a non-goal (section 7) |

## 9. Critique

By a fresh agent on 2026-12-28, which read the code and Keystatic's installed source; each finding below was checked against the code before it changed this draft. The owner kept all 15 when approving the spec on 2026-12-28.

1. **The pencils open "Not found" on the live site** (AC-11): in GitHub mode Keystatic routes only `branch/<name>/...`. Reproduced on the production build. Filed as T-43; AC-11 names it.
2. **A new case study needs content edits** (AC-22): the two lines that count the projects, and a Facts sheet. AC-22 lists them.
3. **Saves go to the branch the editor has open** (AC-3, EC-13): Keystatic moves to a new branch on stale data or a refusing rule, and such a branch runs no CI. AC-3 and EC-13 say so; Q-5 asks whether that is allowed.
4. **EC-22 claimed more than the policy gives:** a script can leave by navigation, the token cookie is site-wide, and the editor's policy allows GitHub's API. EC-22 now names the real limits.
5. **Personal data in a live save** had no edge case: added as EC-27.
6. **EC-8's mechanism was wrong:** an account without write access gets Keystatic's fork offer. Corrected.
7. **The pencils go when GitHub's token expires:** added as EC-25.
8. **A website in the owner's own browser and the local editor:** added as EC-26, with the gap it leaves.
9. **Criteria that claimed more than their tests** (AC-5, AC-6, AC-11, AC-12, AC-13, AC-15): each narrowed, or its untested part marked missing (T-44).
10. **AC-9 and `github/repo-not-found`:** the guard rewrites its fallback to the sign-in. AC-9 says so; the test is in T-44.
11. **AC-14 left out `form-action https://github.com`:** added.
12. **AC-1's condition was incomplete,** and section 5 left out `github/created-app`: both added, with EC-30.
13. **Q-3's default went against the template,** which asks for a backlog row per missing test: filed as T-43 and T-44, and Q-3 now asks only when to write them.
14. **A renamed or deleted entry** had no edge case: added as EC-28, with Q-6.
15. **Sign-ins elsewhere** (the App's install return, the `*.vercel.app` address, previews): added as EC-29.

No findings for accessibility (the pencils are labelled links, 32 px) or mobile speed (the editor's code loads only at `/keystatic`).

## Before "Approved"

- [x] Problem and users in one or two sentences
- [x] A user story for each thing a user can do
- [x] Every acceptance criterion answers yes or no, and names its test or "missing"
- [x] All 10 edge-case categories checked
- [x] Non-goals listed
- [x] Every open question answered, a non-goal, or assigned with a default
- [x] Critique done, and the owner decided what to keep
- [x] Missing tests are backlog rows; big decisions are files in `docs/adr/`
- [x] Committed through a pull request

## Tasks

Written on 2026-12-28, after approval and before any code. Each group runs in group mode (`docs/workflow/WORKFLOW.md` section 4, step 3), in one pull request. Group T-44 starts from `main` once Group T-43 is merged, as both change `e2e/site.spec.ts` and this spec. A citation marked "to write" names a test the task adds or renames.

### T-43: The edit pencils open "Not found" on the live site (one pull request)

#### Task 1: In GitHub mode the pencils link `/keystatic/branch/main/<path>` (page)

- **Goal:** In GitHub mode (the condition at `keystatic.config.ts`, line 9, which holds on the build and so on the live site) each pencil links `/keystatic/branch/main/<path>`, which Keystatic routes to that entry's form behind its sign-in; in local mode it links `/keystatic/<path>`, as today.
- **Files:**
  - `editor-storage.ts` (new, in `src/`): `githubStorage()`, the condition moved from `keystatic.config.ts` with its comment on `NEXT_PUBLIC_KEYSTATIC_STORAGE`, and `editorHref(path)`, a pencil's link. Both read the environment when called, and only `NODE_ENV` and `NEXT_PUBLIC_KEYSTATIC_STORAGE`, which Next writes into the bundle at build time: the file also ships to the browser, through `src/app/keystatic/keystatic.tsx`.
  - `editor-storage.test.ts` (new, beside it).
  - `keystatic.config.ts` imports `githubStorage` as `./src/editor-storage.ts`, with its extension: Node's runner loads this file in `src/content/editor.test.ts` and `src/content/files.check.ts`, and cannot resolve `@/`.
  - `src/components/edit-link.tsx` links `editorHref(path)`, imported from `@/editor-storage`.
  - `e2e/site.spec.ts`, the pencils' test.
  - Docs: this spec, `docs/SITE.md`, `docs/BACKLOG.md`, `docs/archive/BACKLOG-DONE.md`, this spec's file in `docs/archive/tasks/` (new), `docs/ROADMAP.md`.
- **Follow:**
  - `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner" for the cookie and the pencils, and "the editor's sign-in screen loads with nothing refused by its policy" for faking every request that would leave the computer (`docs/workflow/WORKFLOW.md` section 2, rule 6), set up before the first `page.goto`.
  - `index.test.ts` > "a screenshot missing from the function takes the size the build read; one on disk is read from its file" for setting `process.env` in a unit test and restoring it with `t.after`.
  - A new file, not an import from `keystatic.config.ts`: that import would bring `@keystatic/core` into the pages' server code, and a copy would give the condition two homes.
- **Depends on:** nothing.
- **Library behaviour:**
  - In GitHub mode Keystatic routes only `branch/<name>/...` and shows "Not found" for any other path under `/keystatic`, before any sign-in check (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, lines 8156 to 8160). In local mode it reads the path with no branch, so a `branch/...` path is "Not found" there (lines 7954 and 8182).
  - Signed out, it shows "Log in with GitHub": an `<a>` with `role="button"` (`node_modules/@keystar/ui/dist/keystar-ui-button.js`, line 707; `node_modules/react-aria/dist/private/button/useButton.mjs`, line 38) that links `/api/keystatic/github/login?from=<the path>`, the path URL-encoded (`keystatic-core-ui.js`, lines 8299 to 8301 and 8314).
  - The sign-in keeps `from` only when it matches `keystaticRouteRegex`, which needs `branch/` (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, line 275, used at lines 419 and 537): that is how the form reopens after GitHub (AC-6).
  - Signed out, its only request is a POST to the site's own `/api/keystatic/github/refresh-token` (`node_modules/@keystatic/core/dist/index-9cd2e7e2.js`, lines 1395 to 1410), which answers 404 on a build without the secrets (AC-10), so the sign-in screen shows.
  - Outside local mode it moves `localhost` to `127.0.0.1` (`keystatic-core-ui.js`, lines 8386 to 8393 and 8414), where the test's `localhost` cookie is absent.
- **Done when:**
  - A unit test, failing first as the module is missing: to write: `editor-storage.test.ts` > "a pencil links the editor's branch route in GitHub mode, and its plain route in local mode", for development, production, and development with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`.
  - The pencils' test, renamed: to write: `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form". In order: no pencil for a visitor; with the cookie set, the pencils show and their links are read; the cookies are cleared, a safeguard should Keystatic stop moving to `127.0.0.1`; the "Edit experience" pencil is clicked, and the "Log in with GitHub" button shows, found by its role with the default 5 s wait (WebKit sometimes misses it under load, T-41), and its link's `searchParams.get("from")` is `branch/main/singleton/experience`; last, every link read starts with `/keystatic/branch/main/`.
  - Before the change, the browser test fails on the build: the clicked pencil shows "Not found".
  - In local mode (`npm run dev`) the pencils link `/keystatic/<path>` and open their forms, seen in the running app.
  - The comment above `EditLink` names both links.
  - The check command and the full check pass. Not a visible change: the pencils look the same, so the Definition of Done's items 7 and 8 do not apply.
  - This spec:
    - AC-1 cites `githubStorage` in the new file for the condition, instead of `keystatic.config.ts` line 9; the Related row lists the new file; AC-22's lines 209 to 211 are checked again.
    - AC-6's Test column adds the renamed browser test, for the `from` the sign-in screen sends.
    - AC-11's Test column becomes the unit test (the links in both modes), the renamed browser test, and "following a pencil while signed in, and on the live site: manual, as it needs GitHub (the owner step below)"; "missing, T-43" and "today it fails on the live site" go.
    - EC-9 and EC-19 cite the new title. The old title is a prefix of the new one, so the spec check would not catch a stale citation.
    - A Changes row.
  - `docs/SITE.md` section 7 drops its sentence that the pencils open "Not found" on the live site until T-43 is fixed, with a Changes row.
  - Filing: T-43 moves to `docs/archive/BACKLOG-DONE.md`; this group's tasks, with their Coverage row, move to this spec's file in `docs/archive/tasks/`; the roadmap's "Now" block names Group T-44.
  - The pull request holds the owner step, for after the merge is live: 1. Sign in at https://www.cjose.dev/keystatic. 2. Open https://www.cjose.dev. 3. Click the pencil beside Experience. It worked when Experience's form opens, not "Not found".
- **Covers:** AC-6 (the `from` the sign-in screen sends), AC-11, T-43.

### T-44: The editor's missing tests (one pull request)

These tests cover behaviour that already works, so no code outside the tests changes. Each test shows it guards something: the behaviour is broken on purpose, the test fails, and the behaviour is restored.

#### Task 1: The guard's state cookie lasts an hour, and `repo-not-found` gets it too (endpoint)

- **Goal:** The unit tests check the state cookie's hour, and the guard's state on `github/repo-not-found` when it falls back to the sign-in.
- **Files:** `src/app/api/keystatic/github-guard.test.ts`.
- **Follow:** `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it for the return" (its helpers `call`, `stateOf`, `cookies` and `fakeGitHub`), and "the editor's other routes answer as Keystatic does" for comparing the guarded route with Keystatic's own `GET`.
- **Depends on:** nothing.
- **Library behaviour:** `github/repo-not-found` tries to refresh the token and, when that fails, answers as `github/login` does (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 527 to 532); with no refresh cookie the refresh fails before any request (lines 498 to 502); and `github/login` from the editor's home sends GitHub no `state` (lines 542 to 544), so a state on that answer is the guard's (`src/app/api/keystatic/github-guard.ts`, lines 67 to 78).
- **Done when:**
  - The sign-in test also checks `Max-Age=3600` on the state cookie, and its title says so: to write: `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it an hour for the return".
  - A new test: to write: `github-guard.test.ts` > "github/repo-not-found that cannot refresh sends the owner to sign in, with the state the return needs". The answer redirects to GitHub's sign-in with a hex `state` and sets `hoshinfo-gh-state-<state>=1`; Keystatic's own answer to the same request carries no state; the fetch fake counts no call.
  - Each fails when the guard is changed on purpose (`Max-Age=60`; the rewrite at lines 67 to 78 skipped) and passes once it is restored; the check command passes.
  - This spec: AC-5, AC-9 and EC-16 cite the tests, with no "missing" left in them; a Changes row.
- **Covers:** AC-5, AC-9, EC-16, T-44.

#### Task 2: The editor stays out of a deployment without its secrets, and out of search (check)

- **Goal:** The browser checks cover the editor's API on a deployment without the GitHub App's secrets, the sitemap leaving the editor out, and the editor page's `noindex`.
- **Files:** `e2e/site.spec.ts`.
- **Follow:** `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor" and "the editor answers, and loads none of the site's styles": requests through Playwright's `request`, with no page.
- **Depends on:** nothing.
- **Library behaviour:** Next writes `robots: { index: false, follow: false }` (`src/app/keystatic/layout.tsx`, line 7) as `noindex` and `nofollow` in the page's robots meta tag (`node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md`, line 641). It also adds `noindex` to any 404 page (`node_modules/next/dist/docs/app/api-reference/file-conventions/not-found.md`, line 192), so the test checks the editor's status first. The 404 test relies on a build with none of the three secrets: CI sets none (`.github/workflows/ci.yml`), and this computer keeps none after `README.md`, setup step 6; a comment in the test says so.
- **Done when:**
  - A new test: to write: `site.spec.ts` > "without the GitHub App's secrets the editor's API answers 404 and says it is not set up". `GET /api/keystatic/github/login` answers 404 with "The editor is not set up on this deployment yet.", not a redirect to GitHub.
  - The sitemap test also checks that no entry names `/keystatic` or `/api/`, as its title already says.
  - A new test: to write: `site.spec.ts` > "the editor's page asks search engines not to index or follow it". `/keystatic` answers 200, and its robots meta tag is `noindex, nofollow`.
  - Each fails when its behaviour is broken on purpose (`notSetUp` answering 200; `/keystatic` added to `src/app/sitemap.ts`; `robots` removed from the editor's layout) and passes once it is restored; the full check passes.
  - This spec: AC-10, AC-13 and EC-12 cite the tests, with no "missing" left in them; a Changes row. T-44 moves to `docs/archive/BACKLOG-DONE.md`, this group's tasks to this spec's file in `docs/archive/tasks/`, and the roadmap's "Now" block says what comes next.
- **Covers:** AC-10, AC-13, EC-12, T-44.

### Coverage

Every criterion and edge case this list closes, and the task that does it.

| Backlog item and spec ID | Task |
| --- | --- |
| T-43: in GitHub mode a pencil opens the editor at its form, on the build and so on the live site (AC-11; AC-6's `from`) | T-43, 1 |
| T-44: the state cookie's hour (AC-5, EC-16) | T-44, 1 |
| T-44: `github/repo-not-found`'s fallback gets the state (AC-9) | T-44, 1 |
| T-44: the API's 404 without the secrets (AC-10, EC-12) | T-44, 2 |
| T-44: the sitemap leaves the editor out, and its page's `noindex` (AC-13) | T-44, 2 |

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-28 | T-43 fixed: in GitHub mode the pencils link `/keystatic/branch/main/<path>`; AC-1, AC-6, AC-11, EC-9 and EC-19 cite the new unit test and the renamed browser test | T-43 |
| 2026-12-28 | Group T-43's task revised after its readiness review: the sign-in button's role, a unit test for the links in both modes, the spec rows the move makes stale, one name for each mode | `docs/workflow/PROMPTS.md`, "Readiness review" |
| 2026-12-28 | Tasks written for T-43 and T-44 | Before any code (`docs/workflow/templates/spec.md`, "Tasks") |
| 2026-12-28 | Approved by the owner, with every critique finding kept; Q-2 keeps its default | The owner's approval |
| 2026-12-28 | Q-1 and Q-3 to Q-6 answered: owner only, tests after approval, no phone, branch saves allowed, no redirects | The owner's answers |
| 2026-12-28 | Critique applied: the pencils' bug (T-43), saves to other branches, the token's real limits, personal data, renames, and criteria narrowed to their tests (T-44) | Section 9 |
| 2026-12-28 | Written as built, from the code, tests and archived backlog rows | The editor has roles and an outside service, so it needs a spec (`docs/workflow/WORKFLOW.md` section 4, step 2); it was built before one |
