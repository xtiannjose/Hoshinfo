# Brief: Case studies in the home page's language

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-11 |
| Related | F-8 (`docs/archive/BACKLOG-DONE.md`), ideas 13, 14 and 17 of `docs/research/portfolio-look.md`, `docs/specs/editorial-redesign.md` (its non-goal: the case-study layouts were left to a later brief), `src/app/(site)/projects/[slug]/page.tsx`, `src/components/section.tsx`, `src/components/cover.tsx`, `keystatic.config.ts`, `src/content/index.ts` |

## 1. Problem

The home page was redesigned (`docs/specs/editorial-redesign.md`), but a case study keeps the older design: pill buttons, a dot-separated line of tools, framed screenshots on the page colour and no label-left grid, so a visitor going from the home page to a case study sees two designs. It says what each product does and how it is built, but not the owner's role, the problem or the outcome. NN/g's portfolio research asks for all three, and amlan.me and nickclement.com, two of the sites `docs/research/portfolio-look.md` studied, show them. Its "On a phone" row fills less than half the width at 1280 px.

## 2. Approaches

None adds a package.

| Approach | For | Against |
| --- | --- | --- |
| A: Full: the home page's grid | Every section label-left, as on the home page, with the same sticky label from 1280 px; the name with the home page's labels; the first image on its tinted cover; text links instead of pills; "My role", "The problem" and "Outcome" from the editor; each phone beside its caption, so "On a phone" fills its row | The biggest change: the case-study browser checks are rewritten where they read the old markup |
| B: Light: keep the layout | The home page's labels, text links instead of pills, screenshots on tinted backdrops | The two pages still differ in structure |
| C: Skip | No work | The step from the home page stays |

**Pick:** A, because B leaves the case study's structure unlike the home page the visitor came from. **The owner's choice:** A (2026-12-04), with the role, problem and outcome sections as editor fields the owner fills: each stays hidden until it has text, so nothing about the owner's work is invented.

## 3. Done when

- Every section of a case study has its label on the left and its content on the right when there is room, stacking on a phone, with the label staying in view from 1280 px, as on the home page. Check: `e2e/site.spec.ts` > "from 1280 px each section's label sits left of its content, as on the home page".
- The top shows the name with its labels (up to three tools, and Live), the tagline, the facts list when the project has one (`docs/specs/portfolio-ideas.md`), and the first image on the project's tinted cover, still fetched first as the page's largest paint. Check: `e2e/site.spec.ts` > "the top has its labels and the cover on its tint; Live site and Code are text links"; CI's Lighthouse job.
- "Live site" and "Code" are text links, and the full stack is one list in the Overview, not pills. Check: `e2e/site.spec.ts` > "the top has its labels and the cover on its tint; Live site and Code are text links".
- "My role", "The problem" and "Outcome and what I learned" come from editor fields, and each section shows only when its field has text. Check: `src/content/index.test.ts` > "written: an optional field counts only when it has words"; `e2e/site.spec.ts` > "My role, The problem and Outcome show only once written in the editor".
- "How it fits together" is flat, in the page's language: each tier a row under a hairline with its numbered label on the left, its parts as plain text two across from 640 px, each tool in a 3 px chip, and a gold rule for the project's own tier. Check: `e2e/site.spec.ts` > "case studies show How it fits together: the file's tiers in order, and a part with its technical name"; screenshots in the pull request.
- "Screens" shows each desktop screen on the project's tint with its phone version in the corner, at every width. Check: `e2e/site.spec.ts` > "case studies: each screenshot in Screens shows its phone version in the corner".
- "On a phone" shows each phone screen beside its caption, two across from 640 px, so the row is full at 1280 px. Check: `e2e/site.spec.ts` > "On a phone: each phone beside its caption, two across from 640 px".
- axe passes in Day and Night, and the Lighthouse budgets hold. Check: `e2e/site.spec.ts` > "accessibility (WCAG 2.2 AA)"; CI's Lighthouse job.

## 4. Non-goals

- New copy: the owner writes the role, problem and outcome; the case studies keep their text.
- A year field (the editorial brief's non-goal still holds).
- The home page, which keeps its layout.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-04 | Drafted with three approaches; approved as A, with the three new sections as editor fields the owner fills | The owner chose to build every idea of `docs/research/portfolio-look.md`, and picked the full grid |
| 2026-12-04 | Built on `feature/f4-case-study`: the section and labels components moved out of the home page, the three fields added, the page rebuilt; its checks are the "case study in the home page's language" browser tests in `e2e/site.spec.ts` | Approach A |
| 2026-12-06 | Related points at F-8 in `docs/archive/BACKLOG-DONE.md`, the row this brief was filed under, instead of F-4 in `docs/BACKLOG.md` | F-8 is archived, and F-4 is the type-scale row |
| 2026-12-08 | The problem says a visitor sees two designs and names the sites that show a role, problem and outcome; the pick keeps only the reason the brief can show | "The older language" hid the problem, "it studied" had two readings, and the pick claimed where visitors spend their time, which the site cannot measure (audit EGM-ST-10, EGM-ST-12, T-27) |
| 2026-12-08 | The Check lines name their tests as `` `file` > "title" ``, so the spec check finds a renamed or deleted one | T-28 (audit DOCS-7) |
| 2026-12-09 | The top names the facts list under the tagline, built by `docs/specs/portfolio-ideas.md` | F-9, idea 1: the proof first |
| 2026-12-11 | How it fits together is flat: each tier a row under a hairline with its label on the left, its parts as plain text two across from 640 px, tools in the site's chips, and a gold rule for the project's own tier. Section 3 changed to match | Its rounded panels of cards were the component look this brief moved the rest of the page away from (audit UX-13, T-25) |
| 2026-12-11 | "A closer look" is "Screens" and "How it is built" is "Decisions"; the top's labels are described as the case study's own, as the home page now shows tools alone; section 3 changed to match | A stock heading, two neighbouring labels both starting "How it", and the home page's labels changing (audit SLOP-4, SLOP-12, T-25) |
| 2026-12-14 | The top's labels drop the "Personal" chip | Every case study is the owner's own, so it told the reader nothing, and it spent the star on a label (unslop audit); the owner agreed |
