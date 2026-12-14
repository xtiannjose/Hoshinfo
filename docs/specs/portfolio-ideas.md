# Brief: five ideas from the developer-portfolio research

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-13 |
| Related | F-9 and T-29 (`docs/archive/BACKLOG-DONE.md`); `docs/research/developer-portfolios.md`, ideas 1, 3, 10, 11 and 15; audit EGM-IR-8, EGM-IR-10, EGM-IR-12 and EGM-IR-13; `docs/specs/case-study-redesign.md`; `src/app/(site)/projects/[slug]/page.tsx`, `src/components/missing-page.tsx`, `src/app/(site)/page.tsx` (`Toolbox`), `src/app/apple-icon.tsx`, `src/app/globals.css`, `keystatic.config.ts`, `src/content/index.ts` |

## 1. Problem

The research note (F-9) found five small gaps a visitor meets:
- A case study's proof sits in the fifth "Decisions" item, in small muted text.
- The 404 page still speaks the older look: a pill button, rounded cards, a semibold heading.
- On a phone the Toolbox puts one group to a row, 1,406 px tall at 375 px.
- The site has no Apple touch icon, so iOS has no icon of the site's own for a Home Screen link.
- Selected text takes the browser's own colours, not the site's.

The note's plans left details open, which T-29 lists (audit EGM-IR-8, EGM-IR-10, EGM-IR-12 and EGM-IR-13). This brief settles them.

## 2. Approaches

Each idea was first built on the owner's preview branch (`preview/f9-ideas`, never committed), then rebuilt from `main` as settled here.

| Idea | Settled | Not taken |
| --- | --- | --- |
| 1, the facts list | An optional `facts` list in each project's file, each item `{ value, label }` with the number as it reads (`1,182`), edited as "Facts" in the editor after the summary. It shows under the tagline as a `<dl>`: each number in the title step, extra bold and wide, over its label in small muted text. For now each project lists its test counts and decision records, from its sheet in `docs/facts/`. An empty list shows nothing, and the site's reader takes a missing list as empty itself (`src/content/index.ts`), so nothing relies on Keystatic's reading of it | The numbers left in "How it is built" alone; a year or timeline (a non-goal of both briefs); "Role" as a fact, since the owner's role is prose and keeps its own section (F-8) |
| 3, the 404 page | The heading "This page could not be found" and the link "Home page" stay, as the browser tests and people's habits expect. One line under the heading; the heading in the display step, extra bold and wide like a case study's name; "Home page" a gold-underlined text link. The case studies sit in `<Section id="case-studies" label="Case studies">`, each as its name (title step) with the case study's `<Labels>` and its tagline. `src/components/link-button.tsx` goes, its last user gone | Covers on the 404 page: heavier, for a page whose job is to find the way |
| 10, the Toolbox on a phone | Below 640 px each group's basis is 140 px with a 24 px gap, so two groups need 304 px, which a 360 px phone leaves (328 px of content). Below about 336 px, such as 320 px, each group takes a row again. From 640 px it stays as before (180 px, 48 px) | A two-column grid: from 640 px the flex row already fits as many groups as the width allows |
| 11, the touch icon | `src/app/apple-icon.tsx`: the star on Night's navy (`#141b2e`), 180 × 180 px, square to the edges. Next names an `apple-icon` file in every page's head as `<link rel="apple-touch-icon">` (`node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md`, lines 48 to 59), the 404 page's included | A copy of `icon.tsx` with its 14 px corners: iOS rounds the corners itself and fills transparent ones black (EGM-IR-13) |
| 15, selected text | `::selection` in the star's gold (`--star`, the same in both themes) with Day's ink (`#2b1d14`) in both themes: 8.8:1, over WCAG's 4.5:1. The gold is at 99%: WebKit paints an opaque selection ground see-through, which over Night's navy gave 4.2:1, and leaves one with alpha as it is | The browser's own colours: MDN advises against overriding them for looks alone, but the owner kept the change after the preview |

**Pick:** each idea as settled above. **The owner's choice:** ideas 1, 3, 10, 11 and 15 as previewed, rebuilt from `main` (2026-12-09). Idea 2, also previewed, was left out.

## 3. Done when

Each item answers yes or no; once built, these bind like a spec's criteria (`docs/workflow/WORKFLOW.md` section 4, step 2).

- A case study with facts shows them under its tagline, in its file's order, and one without shows none. Check: `e2e/site.spec.ts` > "a case study shows its facts under the tagline, each number found in its fact sheet".
- Each fact's number appears in its project's sheet in `docs/facts/`, commas aside, so a number with no source fails. Check: `e2e/site.spec.ts` > "a case study shows its facts under the tagline, each number found in its fact sheet".
- A file written by hand without `facts` reads it as an empty list, as the editor does. Check: `src/content/index.test.ts` > "an entry written by hand without its lists reads them as empty, as the editor does".
- The 404 page keeps its status, title, `noindex`, heading, "Home page" link and the site's chrome. Its "Home page" is a text link, not a pill, and it lists every case study with its labels and tagline, with room above the footer. Check: `e2e/site.spec.ts` > "is a 404 with a way back".
- The 404 page passes axe in Day and Night. Check: `e2e/site.spec.ts` > "accessibility (WCAG 2.2 AA)", which loads `/projects/does-not-exist` in both.
- The 404 page still ships only with a 404. Check: `e2e/site.spec.ts` > "a page's HTML does not carry the 404 page, nor a third copy of the site's CSS".
- At 360 and 375 px the Toolbox sets two groups to a row, and no project name runs past its column. Check: `e2e/site.spec.ts` > "on a phone the Toolbox sets its groups two to a row", "the Toolbox keeps each project's name whole, wrapping one only when it is wider than its column".
- Every page, the 404 page too, names one Apple touch icon: a 180 × 180 px PNG with no transparent corner. Check: `e2e/site.spec.ts` > "the Apple touch icon is the star at 180 px, square to the edges".
- Selected text reaches 4.5:1 in Day and Night, as painted, in Chromium and WebKit; iOS draws its own selection, which a screenshot does not show. Check: `e2e/site.spec.ts` > "selected text reaches 4.5:1 in Day and Night".
- A case study's top, the 404 page and the Toolbox look right at 375, 768 and 1280 px. Check: screenshots in the pull request.
- The Lighthouse budgets hold. Check: CI's Lighthouse job.

## 4. Non-goals

- The numbers inside "Decisions" (once "How it is built") stay as written: that copy is the owner's (T-25's copy rewrites).
- The other ideas of the note: 2, 4 to 9, 12, 14 and 16 (idea 13 is done, T-18). Ideas 2, 7, 8 and 14 were built later (`docs/specs/last-portfolio-ideas.md`); the owner dropped the rest (2026-12-13).
- A year or a timeline in the facts list.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-09 | Brief written and built: ideas 1, 3, 10, 11 and 15 rebuilt from `main` after the owner's preview; T-29's choices for ideas 1, 3, 10 and 11 settled here | F-9, T-29; the owner kept these five of the six previewed |
| 2026-12-09 | Selected text at 99% gold, measured on painted pixels; the facts check compares whole numbers; the phone Toolbox's limit under 336 px, the library sources and every check named | The review pass: WebKit painted the Night selection at 4.2:1, which the computed style hid, and a fact such as "1.5" passed on "105" |
| 2026-12-11 | "How it is built" is now "Decisions" in the proof and non-goal lines | The case study renamed the section so it no longer starts "How it ..." beside "How it fits together" (audit SLOP-12, T-25) |
| 2026-12-13 | Related points at F-9 and T-29 in `docs/archive/BACKLOG-DONE.md`; the non-goals name the brief that built ideas 2, 7, 8 and 14 | F-9 and T-29 are done and archived |
