# Spec: The editor

| | |
| --- | --- |
| Status | Draft |
| Kind | As-built (written from existing code, tests and decisions) |
| Updated | 2026-12-28 |
| Related | T-21 (the editor's field rules), T-22, T-23 and T-32 in `docs/archive/BACKLOG-DONE.md`; audit SECURITY-2 to SECURITY-5; `keystatic.config.ts`, `src/app/keystatic/`, `src/app/api/keystatic/`, `src/components/edit-link.tsx`, `src/components/editor-only.tsx`, `next.config.ts` (the editor's policy); `docs/SITE.md` section 7 |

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
| AC-1 | In development, `/keystatic` saves to the files in `content/` and `public/shots/` with no sign-in (`storage: { kind: "local" }` when `NODE_ENV` is not production, `keystatic.config.ts`) | US-1 | manual: a save in `npm run dev` shows as a changed file in `git status` |
| AC-2 | `npm run dev` answers only on this computer, as the local editor has no sign-in | US-1, US-6 | `dev-server.test.ts` > "npm run dev listens on this computer only" (unit) |
| AC-3 | On the live site the editor uses GitHub, and each save is one commit to `main` named `Update <path>` (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, line 1935) | US-2 | manual, not yet seen: `main` holds no editor save so far (`git log --first-parent --grep="^Update " main` lists none on 2026-12-28); Q-2 |
| AC-4 | A save to `main` goes live only after CI's "Lint, build and browser tests" job passes (Vercel's Deployment Checks, `docs/CONTEXT.md` section 3) | US-2, US-4 | manual: the Vercel setting, confirmed 2026-12-03 |
| AC-5 | A sign-in sends GitHub a `state` and keeps it in an HttpOnly cookie for an hour; a return from GitHub without that state is refused before it reaches GitHub, and a return with it signs in | US-6 | `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it for the return", "a return from GitHub without the state its sign-in set is refused, and never reaches GitHub", "a return from GitHub with the state its sign-in set signs in, and the state cookie goes" (unit) |
| AC-6 | A sign-in started deep in the editor reopens that page after GitHub | US-2 | `github-guard.test.ts` > "a sign-in from a page deep in the editor keeps Keystatic's own state, which reopens that page" (unit) |
| AC-7 | An error from GitHub shows a fixed message, never text taken from the address | US-6 | `github-guard.test.ts` > "an error from GitHub shows a fixed message, never the text in the address" (unit) |
| AC-8 | A sign-out from another site is refused, however the address spells it; one from the editor's menu, a bookmark or a typed address works | US-6 | `github-guard.test.ts` > "sign-out from another site is refused, however the address spells it", "sign-out from the editor's own menu, a bookmark or a typed address still works" (unit) |
| AC-9 | The editor's other routes answer exactly as Keystatic's do | US-2 | `github-guard.test.ts` > "the editor's other routes answer as Keystatic does" (unit) |
| AC-10 | A deployment without the GitHub App's three secrets still builds, and its editor API answers 404 with "The editor is not set up on this deployment yet." (`src/app/api/keystatic/[...params]/route.ts`) | US-2 | missing: Q-3 |
| AC-11 | The pencils are absent for visitors, present once the editor's sign-in cookie is in the browser (and always in development), and each opens its own form | US-3, US-5 | `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner" (browser) |
| AC-12 | The editor loads none of the site's styles, header or footer | US-5 | `site.spec.ts` > "the editor answers, and loads none of the site's styles" (browser) |
| AC-13 | `robots.txt` disallows `/keystatic` and `/api/`, the sitemap leaves the editor out, and the editor's page asks not to be indexed (`src/app/keystatic/layout.tsx`) | US-5 | `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor" (browser); the `noindex` itself: missing, Q-3 |
| AC-14 | The editor has its own content security policy: the site's, plus GitHub's API, raw files and avatars and Google Fonts, and nothing else; framing is blocked; its sign-in screen loads with nothing refused | US-6 | `site.spec.ts` > "security headers: strict policy on the site, framing blocked on the editor", "the editor's sign-in screen loads with nothing refused by its policy" (browser) |
| AC-15 | Every link field must start with `https://` (an optional one may stay empty); an address is lowercase letters, digits and hyphens; required text refuses a value of only spaces; a tagline is at most 160 characters; an Experience link is `#address`, `https://` or empty | US-4 | `editor.test.ts` > "the editor: every link must start with https://, and an optional one may stay empty", "the editor: an address is lowercase letters, digits and hyphens, as the 404 proxy expects", "the editor: required text refuses a value that is only spaces", "the editor: a tagline is at most 160 characters, so it fits the link-preview card", "the editor: an Experience link is a home page section (#address) or an https:// address, or empty" (unit) |
| AC-16 | The check command and CI run every content file through the same rules, so a file edited by hand cannot skip them | US-4 | `files.check.ts` > "every entry passes the editor's own rules: https links, addresses, no blank text, the tagline's length" (content) |
| AC-17 | Every screenshot a field names exists under `public/shots/` at the size `docs/CONTEXT.md` section 8 asks for | US-4 | `files.check.ts` > "every screenshot exists, has the size docs/CONTEXT.md section 8 asks for, and is under public/shots" (content) |
| AC-18 | Each project and work address is used once, and none takes the name of a home page section | US-4 | `files.check.ts` > "every project and work address is used once, and none is the name of one of the home page's own sections" (content) |
| AC-19 | A Decisions item's record links into that project's own repository at a fixed commit | US-4 | `files.check.ts` > "a decision record is in the project's own repository, at a fixed commit" (content) |
| AC-20 | Each number in a case study's Facts appears in its sheet in `docs/facts/` | US-4 | `site.spec.ts` > "a case study shows its facts under the tagline, each number found in its fact sheet" (browser) |
| AC-21 | "My role", "The problem" and "Outcome and what I learned" show on a case study only once written | US-1, US-2 | `site.spec.ts` > "My role, The problem and Outcome show only once written in the editor" (browser) |
| AC-22 | A case study added in the editor needs no other edit: the browser checks and the sitemap pick it up, and an address with no file answers 404 (`src/proxy.ts`) | US-1, US-2 | `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor", "is a 404 with a way back" (browser) |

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
| EC-8 | Permissions and roles | A GitHub account without write access to the repository signs in and saves | GitHub refuses the commit and Keystatic shows its error (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, line 1987); nothing reaches `main` | manual: relies on GitHub; Q-1 |
| EC-9 | Permissions and roles | A visitor sets a cookie named `keystatic-gh-access-token` | The pencils show, as only the cookie's presence is checked (`src/components/editor-only.tsx`), but every form still needs a real GitHub sign-in | `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner" (browser) shows the pencils; the sign-in: manual |
| EC-10 | Failures | GitHub is down or slow during a save | Keystatic shows the error and commits nothing; the live site is unchanged | n/a here: Keystatic's own behaviour, not tested in this repository |
| EC-11 | Failures | A save passes the editor's rules but fails CI (a fact missing from its sheet, a screenshot off size) | The commit is on `main` but Vercel does not publish it; the next save or a pull request that fixes it publishes both (`docs/CONTEXT.md` section 3) | manual: Deployment Checks |
| EC-12 | Failures | A deployment lacks the GitHub App's secrets | The build passes and the editor's API answers 404 (AC-10) | missing: Q-3 |
| EC-13 | Stale data and concurrency | A save on the live site after `main` moved (a merge, or a save from another tab) | Keystatic retries on the new head when the entry is unchanged there, and otherwise asks for a new branch instead of overwriting (`node_modules/@keystatic/core/dist/keystatic-core-ui.js`, lines 1956 to 1983) | n/a here: Keystatic's own behaviour |
| EC-14 | Stale data and concurrency | A screenshot replaced in development still shows the old image | Delete `.next/cache/images` (`docs/CONTEXT.md` section 10); Vercel builds without that cache | manual |
| EC-15 | Stale data and concurrency | Screenshots reordered in a list | Keystatic renames their files after their new places (`docs/CONTEXT.md` section 10); the content check still finds each one | AC-17 |
| EC-16 | Time | A sign-in left at GitHub's two-factor step for over an hour | The return is refused; signing in again from `/keystatic` works | missing: `github-guard.ts` sets the hour (`Max-Age=3600`), but no test checks it; Q-3 |
| EC-17 | Time | The GitHub access token expires during a session | Keystatic renews it with its refresh token (`github/refresh-token`, `node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, line 355) | n/a here: Keystatic's own behaviour |
| EC-18 | Devices and access | The owner edits from a phone | Not promised: Keystatic's own interface, never checked here | Q-4 |
| EC-19 | Devices and access | A keyboard or screen reader user meets a pencil | Each pencil is a link with a label naming its content ("Edit experience") | `site.spec.ts` > "edit pencils: hidden from visitors, shown to the signed-in owner" (browser) finds it by that name |
| EC-20 | Devices and access | No JavaScript | No pencils (they are drawn in the browser) and no editor (Keystatic is a browser app); the site itself still works | manual |
| EC-21 | Abuse and security | A link that carries someone else's GitHub `code`; a sign-out link on another site; an error text in the address | Each refused (AC-5, AC-7, AC-8) | AC-5, AC-7, AC-8 |
| EC-22 | Abuse and security | A script that got onto the editor reads the access token (the cookie is readable by scripts, by Keystatic's design) | The editor's policy lets it send data only to this site, GitHub and Google Fonts (AC-14) | AC-14 |
| EC-23 | Abuse and security | A device on the same network reaches the development editor, which has no sign-in | `npm run dev` does not listen on the network (AC-2) | AC-2 |
| EC-24 | Abuse and security | The GitHub App's secrets | They live only in Vercel's settings, typed by the owner; a `.env` holds them only during the one-time setup (`README.md`, setup step 6; `docs/workflow/WORKFLOW.md` section 3, rule 1) | manual |

## 5. Data and interfaces

- **Fields:** every form, field and rule is in `keystatic.config.ts`; which file each form writes, and where its content shows, is in the "Where things are" table of `README.md`. The pages read the files with `fs` (`src/content/index.ts`), and `check:content` runs each one through Keystatic's own reader (`src/content/files.check.ts`).
- **Pages:** `/keystatic` and everything under it is Keystatic's browser app (`src/app/keystatic/`), outside the site's layout.
- **Endpoints** under `/api/keystatic/` (`src/app/api/keystatic/[...params]/route.ts`, GET and POST):
  - In development, Keystatic's local routes `tree`, `blob/...` and `update`, which read and write the files on disk (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 98 to 105).
  - On the live site, the GitHub routes `github/login`, `github/oauth/callback`, `github/refresh-token`, `github/repo-not-found` and `github/logout` (same file, lines 349 to 377), each through `guardGitHubAuth` (`src/app/api/keystatic/github-guard.ts`). Saves themselves go from the browser straight to GitHub's API, not through this site.
- **Cookies:** Keystatic's `keystatic-gh-access-token` (site-wide, readable by scripts, as long as GitHub's token lasts) and `keystatic-gh-refresh-token` (HttpOnly, encrypted), both set at line 456 of the same file; the guard's `hoshinfo-gh-state-<state>` (HttpOnly, an hour, only on `/api/keystatic/github`).

## 6. Constraints

- `docs/CONTEXT.md` section 9, "1 and 6, editor saves": a live save is the one exception to the branch and pull request rules.
- `docs/CONTEXT.md` section 3: the four Keystatic variables live in the Vercel project; the deploy waits on CI.
- `docs/CONTEXT.md` section 8: the content rules a save must keep (fictional data in screenshots, sizes, every number sourced in `docs/facts/`, alt text).
- `docs/CONTEXT.md` section 10: the sign-in returns to http://127.0.0.1:3000; `npm run dev` listens only there.
- `docs/workflow/WORKFLOW.md` section 3, rules 1, 5 and 7: secrets, the security headers in one place (`next.config.ts`), and live services read-only for tests.

## 7. Non-goals

- **More than one editor, or roles.** The site has one owner; GitHub's write access is the only gate (Q-1).
- **A review step before a live save.** `docs/CONTEXT.md` section 9 makes editor saves the one exception to pull requests; CI and Deployment Checks are the gate.
- **Drafts or a preview of a save.** A save in development, shown on refresh, is the preview; on the live site a save publishes once CI passes.
- **Editing code, styles or the accessibility statement.** The editor edits `content/` and `public/shots/` only; the statement lives in `src/app/(site)/accessibility/page.tsx` with the checks it describes.
- **Fixing Keystatic itself.** Its sign-in gaps are closed around its handler, not inside it, until a release closes them (T-32, `src/app/api/keystatic/github-guard.ts`).

## 8. Open questions

| ID | Question | Who answers | Outcome |
| --- | --- | --- | --- |
| Q-1 | Will anyone besides the owner ever get write access to the repository? Today any account with write access can save | Owner | Default: owner only; adding a collaborator is then a change to this spec |
| Q-2 | The live editor has never saved to `main`. Should the owner make a first live save (a one-word change, then its revert) to prove AC-3 and AC-4 end to end? | Owner | Default: AC-3 stays "not yet seen" until the first real save |
| Q-3 | Which missing tests become backlog rows: AC-10 (the API's 404 with no secrets), the editor page's `noindex` (AC-13), EC-12, the state cookie's hour (EC-16)? | Owner | Default: none filed; they stay "missing" here |
| Q-4 | Should editing from a phone work? | Owner | Default: not promised (EC-18) |

## 9. Critique

Pending: a fresh reviewer, after this draft.

## Before "Approved"

- [x] Problem and users in one or two sentences
- [x] A user story for each thing a user can do
- [x] Every acceptance criterion answers yes or no, and names its test or "missing"
- [x] All 10 edge-case categories checked
- [x] Non-goals listed
- [x] Every open question answered, a non-goal, or assigned with a default
- [ ] Critique done, and the owner decided what to keep
- [ ] Missing tests are backlog rows; big decisions are files in `docs/adr/`
- [ ] Committed through a pull request

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-28 | Written as built, from the code, tests and archived backlog rows | The editor has roles and an outside service, so it needs a spec (`docs/workflow/WORKFLOW.md` section 4, step 2); it was built before one |
