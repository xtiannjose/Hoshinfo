# Brief: A daily check of Next.js's advisories

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-16 |
| Related | `docs/workflow/WORKFLOW.md` section 4, step 8; PR #81 (Next.js 16.5.2); `src/next-advisories.ts`, `.github/workflows/next-advisories.yml` |

## 1. Problem

Next.js published eight advisories on 2026-12-15. A day later `npm audit` still found none, and GitHub's advisory database, which npm audit and Dependabot read, answered 404 for them, so nothing told the owner. Step 8 asks for a Critical advisory to be patched and live within 48 hours, which only works if someone notices it in time.

## 2. Approaches

| Approach | For | Against |
| --- | --- | --- |
| A: a daily GitHub Actions workflow that reads Next.js's own advisories and fails when one names a fix newer than the installed `next`; GitHub emails the owner about a failed scheduled run | No new package, a read-only token, a short script in the repository; Dependabot keeps its actions current | It only warns; the patch is still a branch the owner merges. GitHub turns off a public repository's schedules after 60 days with no activity, and emails before it does |
| B: a scheduled Claude routine that checks weekly and opens the patch pull request itself | The owner only merges | Spends Claude usage on every run, needs GitHub access from the cloud, and runs weekly |
| C: nothing more: Dependabot and the monthly check | No work | Days of delay, and the 48 hours depend on the owner noticing |

**Pick:** A, because it closes the gap for the least: the check is the warning, and the patch stays as small as PR #81's. **The owner's choice:** A, 2026-12-16.

How A reads the advisories: `GET /repos/vercel/next.js/security-advisories`, the same list `docs/CONTEXT.md` section 9 names for step 8. Next.js writes their affected ranges freely (">= 13.3, >= 14", "10.x", "16.3.?", with commas that mean "and" in some and "or" in others), and a first version that read them reported 80 old advisories against 16.5.2. A reads only the fixed versions instead: an advisory is reported when it names a fix for the installed release line (its minor when the advisory lists one, else its major) newer than the installed version.

## 3. Done when

- An advisory with a fix newer than the installed `next` is reported with that fix, and the fixed version and later ones pass. Check: `src/next-advisories.test.ts` > "an advisory with a fix newer than the installed next is reported, with that fix", "the fixed version, and later ones, pass".
- A backport to an older minor neither passes nor fails a newer one. Check: `src/next-advisories.test.ts` > "the fix for the installed minor counts first, so an older minor's backport neither passes nor fails it".
- Fixes written loosely are read. Check: `src/next-advisories.test.ts` > "fixes written loosely are read: a v prefix, a list, a canary release".
- The run reads the installed `next` from the lockfile, and an error from GitHub fails it rather than passing. Check: `src/next-advisories.test.ts` > "the run reads the installed next from the lockfile, and stops on GitHub's error rather than passing".
- A withdrawn advisory, another package's, and one with no fix for the installed major are left out. Check: `src/next-advisories.test.ts` > "a withdrawn advisory, another package's, and one with no fix for the installed major are left out".
- Against the real list on 2026-12-16, 16.5.2 passes, while 16.5.0, 16.5.1 and 16.4.5 report the eight advisories of 2026-12-15, and 16.4.4 reports 15. Check: a run of the script and a replay of those versions, in the pull request.
- The workflow runs daily with read-only permissions, and passes on its pull request. Check: the workflow's run on the pull request.

## 4. Non-goals

- Patching: the owner merges a branch, as before (`docs/workflow/WORKFLOW.md` section 6).
- Other packages: Dependabot and `npm audit` cover them; only Next.js's advisories have run days ahead of the database.
- A list of reviewed advisories to ignore: a report clears once `next` is updated past the fix it names, which is the update the report asks for, even when the installed minor turns out not to be affected.
- An advisory whose fix is written without a full version ("16.3.?") or only for another major, and anything past the newest 100 advisories: skipped (the `ponytail:` comments in `src/next-advisories.ts`); Dependabot and the monthly check still catch them.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-16 | Built: `src/next-advisories.ts`, its tests, and `.github/workflows/next-advisories.yml` | The owner's choice A |
