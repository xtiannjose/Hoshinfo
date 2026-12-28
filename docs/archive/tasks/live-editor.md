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
