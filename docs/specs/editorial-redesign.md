# Brief: Editorial redesign

| | |
| --- | --- |
| Status | Approved |
| Updated | 2026-12-03 |
| Related | `src/app/(site)/page.tsx`, `src/components/site-header.tsx`, `src/components/section-nav.tsx`, `src/components/project-carousel.tsx`, `src/components/site-footer.tsx`, `src/app/globals.css`, `e2e/site.spec.ts` |

## 1. Problem

The site reads like a developer template: a carousel at the top, framed screenshots, rows of buttons and round icon buttons. The owner wants it to read as a designer's portfolio, after the editorial style of amlan.me, while keeping what is Hoshinfo's own: the Day and Night palettes that follow Manila time, the star, and the case studies.

## 2. Approaches

None of them adds a package. B adds a display typeface beside Geist (`docs/CONTEXT.md` section 2), loaded with `next/font/google`, which downloads the font at build time and serves it from the site, so the browser sends no request to Google (`node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md`, line 13) and the security policy's `font-src 'self'` stays as it is (`next.config.ts`, line 18).

| Approach | For | Against |
| --- | --- | --- |
| A: Monochrome editorial | The closest to the reference and the strongest "designed" read; colour comes only from the project covers | Day and Night become paper and ink, losing the latte and navy palettes; the site would look like the reference more than like Hoshinfo |
| B: Editorial on Hoshinfo's palette | Keeps the palettes, the star and the clock-driven theme. Takes the reference's structure: a label-left, content-right grid; a one-sentence opening that links the three products; large project covers (screenshots on a tinted backdrop) with small inverted labels; navigation in columns with the Manila time and the current phase; the name set very large in the footer | The hero carousel and the Projects dropdown go, so their browser checks and the axe exclusion for faded carousel cards are rewritten; large covers press on the Lighthouse performance budget |
| C: Light touch | The least work: tighter type and spacing, labels instead of badges | The layout stays, so the template feel stays |

**Pick:** B, because it gets the designed read and the site stays recognisably Hoshinfo. **The owner's choice:** B (2026-12-03), with three changes after the mock-up: the iOne projects come first, at full size; an elegant display typeface beside Geist; and a richer footer that holds the contact details.

## 3. Done when

- Every section of the home page has its label on the left and its content on the right from 1280 px up, and stacks to one column at 375 px. Check: screenshots at 375, 768 and 1280 px in the pull request; the browser check for sideways scroll passes at its four widths.
- The header shows the Manila time and the current phase (Day or Night), and a theme picked by hand still survives a reload. Check: the theme test in `e2e/site.spec.ts`, extended for the time and phase.
- The opening is one short line in the display typeface (two lines at most from 1280 px up), with a line under it whose links lead to the Hoshikopi, Hoshimono and Hoshiask case studies. Check: a browser test.
- Each project is a large cover with its title and labels; the two iOne projects come first, at the same size as the owner's own, and each of the owner's links to its case study. Check: a browser test of the order and the links; axe passes in Day and Night with no exclusion left.
- The display typeface is the owner's pick, recorded as a decision in `docs/adr/`, and served from the site itself. Check: the security-headers test still passes, and a browser test finds no request to `fonts.googleapis.com`.
- The footer holds the contact line, a sitemap, the links elsewhere and a colophon, above the name set large; it replaces the contact section. Check: screenshots in the pull request.
- The carousel and the Projects dropdown are gone, with their tests, and no other check is lost. Check: the review search for lines a test file lost (`docs/PROMPTS.md`) lists only theirs.
- The Lighthouse budgets in `lighthouserc.json` hold. Check: CI's Lighthouse job.
- Every animation respects reduced motion (`docs/CONTEXT.md` section 7). Check: looked at with reduced motion on.
- The case-study pages share the new header, type and footer. Check: screenshots in the pull request.

## 4. Non-goals

- New content: the owner picks the opening line and any new labels; the case studies keep their text.
- Any new package. The display typeface is not one, but changing the stack still needs its decision first (`docs/workflow/WORKFLOW.md` section 6).
- Editor fields: labels come from the stack and the kind of project; a year field in `keystatic.config.ts` is a later change, if wanted.
- The case-study page layouts beyond the shared header, type and footer: a later brief.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-03 | Drafted, with a mock-up of B's home page in Day and Night, desktop and phone | The owner asked for a designer-style revamp after amlan.me |
| 2026-12-03 | Approved as B; iOne projects first; a display typeface and a richer footer added; the mock-up gained typeface and opening-line options | The owner's review of the first mock-up |
