# Brief: Editorial redesign

| | |
| --- | --- |
| Status | Draft |
| Updated | 2026-12-03 |
| Related | `src/app/(site)/page.tsx`, `src/components/site-header.tsx`, `src/components/section-nav.tsx`, `src/components/project-carousel.tsx`, `src/components/site-footer.tsx`, `src/app/globals.css`, `e2e/site.spec.ts` |

## 1. Problem

The site reads like a developer template: a carousel at the top, framed screenshots, rows of buttons and round icon buttons. The owner wants it to read as a designer's portfolio, after the editorial style of amlan.me, while keeping what is Hoshinfo's own: the Day and Night palettes that follow Manila time, the star, and the case studies.

## 2. Approaches

None of them adds a package or a font: Geist stays (`docs/CONTEXT.md` section 2).

| Approach | For | Against |
| --- | --- | --- |
| A: Monochrome editorial | The closest to the reference and the strongest "designed" read; colour comes only from the project covers | Day and Night become paper and ink, losing the latte and navy palettes; the site would look like the reference more than like Hoshinfo |
| B: Editorial on Hoshinfo's palette | Keeps the palettes, the star and the clock-driven theme. Takes the reference's structure: a label-left, content-right grid; a one-sentence opening that links the three products; large project covers (screenshots on a tinted backdrop) with small inverted labels; navigation in columns with the Manila time and the current phase; the name set very large in the footer | The hero carousel and the Projects dropdown go, so their browser checks and the axe exclusion for faded carousel cards are rewritten; large covers press on the Lighthouse performance budget |
| C: Light touch | The least work: tighter type and spacing, labels instead of badges | The layout stays, so the template feel stays |

**Pick:** B, because it gets the designed read and the site stays recognisably Hoshinfo. **The owner's choice:** leans to B (2026-12-03), to confirm after reviewing the mock-up of B's home page.

## 3. Done when

- Every section of the home page has its label on the left and its content on the right from 1280 px up, and stacks to one column at 375 px. Check: screenshots at 375, 768 and 1280 px in the pull request; the browser check for sideways scroll passes at its four widths.
- The header shows the Manila time and the current phase (Day or Night), and a theme picked by hand still survives a reload. Check: the theme test in `e2e/site.spec.ts`, extended for the time and phase.
- The opening is one sentence whose links lead to the Hoshikopi, Hoshimono and Hoshiask case studies. Check: a browser test.
- Each project is a large cover with its title and labels, and the cover and title link to its case study. Check: a browser test; axe passes in Day and Night with no exclusion left.
- The carousel and the Projects dropdown are gone, with their tests, and no other check is lost. Check: the review search for lines a test file lost (`docs/PROMPTS.md`) lists only theirs.
- The Lighthouse budgets in `lighthouserc.json` hold. Check: CI's Lighthouse job.
- Every animation respects reduced motion (`docs/CONTEXT.md` section 7). Check: looked at with reduced motion on.
- The case-study pages share the new header, type and footer. Check: screenshots in the pull request.

## 4. Non-goals

- New content: the owner writes the opening sentence and any new labels; the case studies keep their text.
- A display typeface or any new package: either needs a decision first.
- Editor fields: labels come from the stack and the kind of project; a year field in `keystatic.config.ts` is a later change, if wanted.
- The case-study page layouts beyond the shared header, type and footer: a later brief.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-03 | Drafted, with a mock-up of B's home page in Day and Night, desktop and phone | The owner asked for a designer-style revamp after amlan.me |
