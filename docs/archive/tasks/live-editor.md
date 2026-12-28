# Finished tasks: the editor

From `docs/specs/live-editor.md`, "Tasks", as each group stood when its pull request opened.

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

_Changed in the review pass (commit d75b976): the browser test follows the Experience pencil's link on `127.0.0.1` at once, instead of clicking it on `localhost` and clearing the cookies, as two uncached loads of Keystatic overran the sign-in's 5 s wait in WebKit. The `localhost` cookie stays behind on `127.0.0.1`, so the editor is signed out without clearing it._

| Backlog item and spec ID | Task |
| --- | --- |
| T-43: in GitHub mode a pencil opens the editor at its form, on the build and so on the live site (AC-11; AC-6's `from`) | T-43, 1 |

### T-44: The editor's missing tests (one pull request)

These tests cover behaviour that already works, so no code outside the tests changes. Each new or extended test is shown to fail when the behaviour it checks is broken on purpose, and to pass once that behaviour is restored; the break is never committed.

#### Task 1: The guard's state cookie lasts an hour, and `github/repo-not-found` sets it too (endpoint)

- **Goal:** The unit tests check the state cookie's hour, and the `state` and state cookie the guard adds to `github/repo-not-found` when it falls back to the sign-in.
- **Files:**
  - `src/app/api/keystatic/github-guard.test.ts`.
  - Docs: this spec.
- **Follow:** `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it an hour for the return" (its helpers `call`, `stateOf`, `cookies` and `fakeGitHub`), and "the editor's other routes answer as Keystatic does" for comparing the guarded route with Keystatic's own `GET` (the helper `request`).
- **Depends on:** nothing.
- **Library behaviour:** `github/repo-not-found` tries to refresh the token and, when that fails, answers as `github/login` does (`node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js`, lines 527 to 532); with no refresh cookie the refresh fails before any call to GitHub (`getRefreshToken`, lines 473 to 476, and `refreshGitHubAuth`, lines 499 to 503), so `fakeGitHub` records none; and `github/login` from the editor's home sends GitHub no `state` (lines 542 to 544), so a state on that answer is the guard's (`src/app/api/keystatic/github-guard.ts`, lines 67 to 78).
- **Done when:**
  - The sign-in test also checks `Max-Age=3600` on the state cookie, and its title says so: to write: `github-guard.test.ts` > "the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it an hour for the return".
  - A new test: to write: `github-guard.test.ts` > "github/repo-not-found, when the token cannot be refreshed, sends the owner to sign in with a state, and a cookie keeps it for the return". It sends `call("github/repo-not-found")` with no cookie and no `from`. The answer is a 307 to `https://github.com/login/oauth/authorize` whose `state` is 32 hex digits, as in the sign-in test, and it sets `hoshinfo-gh-state-<state>=1` with `Max-Age=3600`. Keystatic's own `GET` on the same request answers with no `state` (`stateOf` is null). `fakeGitHub`'s `mock.callCount()` is 0.
  - The renamed sign-in test fails with `Max-Age=60` in `src/app/api/keystatic/github-guard.ts`, line 77. The `repo-not-found` test fails when that file returns `response` unchanged at line 67, skipping the rewrite at lines 67 to 78. Each passes once the code is restored, and the check command passes.
  - This spec: the Follow line above and AC-5 take the sign-in test's new title, and AC-5 drops "the hour: missing, T-44"; AC-9's Test column replaces "the `repo-not-found` fallback: missing, T-44" with the new test; EC-16's Test column cites the renamed sign-in test for the hour and "a return from GitHub without the state its sign-in set is refused, and never reaches GitHub" for the refusal, and says the browser dropping the cookie after an hour is not tested here; a Changes row.
- **Covers:** AC-5 (the hour), AC-9 (the `repo-not-found` fallback), EC-16, T-44.

#### Task 2: The editor's API answers 404 on a deployment without the GitHub App's secrets, and the editor stays out of search (check)

- **Goal:** The browser checks cover the editor's API on a deployment without the GitHub App's secrets, the sitemap leaving the editor out, and the editor's page's robots meta tag (`noindex, nofollow`).
- **Files:**
  - `e2e/site.spec.ts`.
  - Docs: this spec, `docs/BACKLOG.md`, `docs/archive/BACKLOG-DONE.md`, `docs/archive/tasks/live-editor.md`, `docs/ROADMAP.md`.
- **Follow:** `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor" and "the editor answers, and loads none of the site's styles": requests through Playwright's `request`, with no page.
- **Depends on:** nothing.
- **Library behaviour:**
  - Next writes `robots: { index: false, follow: false }` (`src/app/keystatic/layout.tsx`, line 7) as `<meta name="robots" content="noindex, nofollow"/>` (`node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md`, line 641; the order and the comma: `node_modules/next/dist/lib/metadata/resolvers/resolve-basics.js`, lines 139 to 154). It also adds `noindex` to any 404 page (`node_modules/next/dist/docs/app/api-reference/file-conventions/not-found.md`, line 192), so the test checks the editor's status first.
  - Playwright's `request.get` follows up to 20 redirects unless `maxRedirects` says otherwise (`node_modules/playwright-core/types/types.d.ts`, lines 20351 and 20392 to 20394). The API test sets it to 0, or a build with the secrets would follow the redirect to github.com (`docs/workflow/WORKFLOW.md` section 2, rule 6) and never show it.
- **Done when:**
  - A new test: to write: `site.spec.ts` > "without the GitHub App's secrets, the editor's API answers 404 and says it is not set up". `GET /api/keystatic/github/login`, requested with `maxRedirects: 0`, answers 404, and its body is "The editor is not set up on this deployment yet." A comment in the test says it needs a build without `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET`: CI sets none (`.github/workflows/ci.yml`), and this computer keeps none after `README.md`, setup step 6.
  - `site.spec.ts` > "robots.txt and the sitemap list the case studies, not the editor" also checks that no `<loc>` in `/sitemap.xml` contains `/keystatic` or `/api/`. The title stays.
  - A new test: to write: `site.spec.ts` > "the editor's page asks search engines not to index or follow it". `/keystatic` answers 200, and its `<meta name="robots">` content is `noindex, nofollow`.
  - The 404 test fails when `notSetUp` (`src/app/api/keystatic/[...params]/route.ts`, line 13) answers 200. The sitemap test fails with `/keystatic` added to `src/app/sitemap.ts`. The `noindex` test fails with `robots` removed from `src/app/keystatic/layout.tsx`. Each break needs its own `npm run build`, with nothing left running on port 3000 (`reuseExistingServer`, `playwright.config.ts`). Each passes once restored, and the full check passes.
  - This spec: AC-10 and EC-12 cite the new 404 test, and for "still builds" the build in the check command and in CI, which run with no Keystatic variables; AC-13's Test column adds the sitemap check and the new `noindex` test; no "missing" is left in them; a Changes row.
  - Filing: T-44 moves to `docs/archive/BACKLOG-DONE.md`. This group's tasks and Coverage rows move to `docs/archive/tasks/live-editor.md`. This spec's Related row lists T-44 with T-43 in `docs/archive/BACKLOG-DONE.md`, and the Tasks intro says both groups are done. The roadmap's "Now" block drops Group T-44 from "Then", leaving the monthly check in early January 2027 first.
- **Covers:** AC-10, AC-13 (the sitemap and the `noindex`), EC-12, T-44.

_Changed in the review pass (commit 807d222): the sitemap check reads each address's path, so a case study whose address starts with "keystatic" is not taken for the editor._

| Backlog item and spec ID | Task |
| --- | --- |
| T-44: the state cookie's hour (AC-5, EC-16) | T-44, 1 |
| T-44: `github/repo-not-found`'s fallback gets the state (AC-9) | T-44, 1 |
| T-44: the API's 404 without the GitHub App's secrets (AC-10, EC-12) | T-44, 2 |
| T-44: the sitemap leaves the editor out, and the editor's page asks not to be indexed (AC-13) | T-44, 2 |
