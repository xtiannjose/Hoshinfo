# Brief: Editorial redesign

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-08 |
| Related | ADR-0007 (`docs/adr/0007-roboto-flex-width-and-grade.md`, replacing ADR-0002, which replaced ADR-0001), T-9, T-10, T-12, F-2, F-3 and F-6 (done, `docs/archive/BACKLOG-DONE.md`), `docs/research/portfolio-look.md`, `src/app/(site)/page.tsx`, `src/components/site-header.tsx`, `src/components/clock.tsx`, `src/components/theme-switch.tsx`, `src/components/site-footer.tsx`, `src/components/back-to-top.tsx`, `src/components/shot.tsx`, `src/components/section.tsx`, `src/components/labels.tsx`, `src/components/cover.tsx`, `src/app/globals.css`, `e2e/site.spec.ts` |

## 1. Problem

The site reads like a developer template: a carousel at the top, framed screenshots, rows of buttons and round icon buttons. The owner wants it to read as a designer's portfolio, after the editorial style of amlan.me, while keeping what is Hoshinfo's own: the Day and Night palettes that follow the visitor's clock, the star, and the case studies.

## 2. Approaches

None of them adds a package. B replaces Geist (then the typeface in `docs/CONTEXT.md` section 2) with Roboto Flex for all text (ADR-0002; the first build also set reading text in Bodoni Moda, ADR-0001, until the owner's review). It loads with `next/font/google`, which downloads the font at build time and serves them from the site, so the browser sends no request to Google (`node_modules/next/dist/docs/app/api-reference/components/font.md`, line 13) and the security policy's `font-src 'self'` stays as it is (`next.config.ts`, line 18).

| Approach | For | Against |
| --- | --- | --- |
| A: Monochrome editorial | The closest to the reference; colour comes only from the project covers | Day and Night become paper and ink, losing the latte and navy palettes; the site would look like the reference more than like Hoshinfo |
| B: Editorial on Hoshinfo's palette | Keeps the palettes, the star and the clock-driven theme. Takes the reference's structure: a label-left, content-right grid; a one-sentence opening that links the three products; large project covers (screenshots on a tinted backdrop) with small inverted labels; navigation in columns with the Manila time and the current phase; the name set very large in the footer | The hero carousel and the Projects dropdown go, so their browser checks and the axe exclusion for faded carousel cards are rewritten; large covers press on the Lighthouse performance budget |
| C: Light touch | The least work: tighter type and spacing, labels instead of badges | The layout stays, so the template feel stays |

**Pick:** B, because it takes the reference's structure (a label-left grid, large covers, navigation in columns, the name set very large in the footer) and keeps the palettes, the star and the clock-driven theme. **The owner's choice:** B (2026-12-03), with these changes after the mock-ups: the iOne projects come first, at full size; Roboto Flex for design and Bodoni Moda for text, in place of Geist; the moon behind the hero, after the planet in Roboto Flex's specimen; and a footer that combines amlan.me's name set very large with marcyen.com's large contact line and three-part bottom row. After reviewing the build (PR #32): Roboto Flex alone, the hero line alone, a simpler footer without the contact line and colophon, a Back to top button, the icon pill switch again, and richer labels beside each project.

## 3. Done when

- Every section of the home page has its label on the left and its content on the right from 1280 px up, and stacks to one column at 375 px. Check: screenshots at 375, 768 and 1280 px in the pull request; the browser check for sideways scroll passes at its four widths.
- On a phone the header is two short rows, the name with the theme switch and then the links, still with no menu; from 640 px each header and footer column has a small caps caption, and the footer repeats Manila's time. Check: the header and caption browser tests.
- The header shows Manila's local time (on a phone, the footer does); the icon pill switch (Auto, Day, Night) shows the chosen option, the one in force even where storage is blocked, and a theme picked by hand still survives a reload and turns other open tabs at once. Check: the theme test in `e2e/site.spec.ts`, extended for the time and the switch.
- The opening is one line, the editor's Headline and Headline ending (today "From first sketch to production."), three lines at most from 1280 px up, with nothing under it. Check: a browser test.
- From 1280 px each section's label stays in view while its content scrolls past, so the left column is never empty. Check: the covers-and-labels browser tests in `e2e/site.spec.ts`.
- Each cover's backdrop is its project's own "Cover colour" (`tint` in its file), not its place on the page. Check: the covers-and-labels browser tests.
- Each project is a large cover with its title and labels (its kind with an icon, up to three of its tools, and Live when it has a live site); the two iOne projects come first, at the same size as the owner's own, and each of the owner's links to its case study. Check: a browser test of the order, the labels and the links; axe passes in Day and Night with no exclusion left.
- Below 640 px a cover with a phone screen shows that screen alone, large enough to read, and the browser fetches only that file; in Night the covers' screens are dimmed a little and edged in light. Check: the covers-and-labels browser tests; screenshots in the pull request.
- Roboto Flex alone replaces Geist (ADR-0007), served from the site itself. Check: the security-headers test still passes, and a browser test finds only Roboto Flex and no request to `fonts.googleapis.com`.
- The header and hero form one band, set apart from the sections below: Night's palette and a field of stars in both themes, under a sky of deeper navy than Night's page, so the band stands apart in Night too. The band stays at the top while the sections scroll up over it, except with reduced motion. Check: the hero's browser tests (the band's navy with Day picked, and against Night's page); screenshots.
- The hero shows the moon (NASA's Scientific Visualization Studio, public domain, credited in the footer) behind the headline, and the headline keeps at least 4.5:1 contrast where it crosses the moon in both themes. Check: contrast measured on screenshots, since axe cannot measure text over an image; the moon is a `next/image` of 200 KB at most, so the Lighthouse budget holds.
- The footer has the name set very large (96% of its container, one line from 640 px, two on a phone), then the links on the left and, on the right, the page's one email link, the copyright and the moon's credit, right-aligned; where the two no longer fit side by side, that column sits under the links on their left edge; it replaces the contact section. A round Back to top button appears at the bottom right once the header is out of view, on every page, and keyboard focus never lands under it. Check: browser tests for the one `mailto:` link, the second column's alignment at 375, 600 and 1280 px, and the button (with its scroll padding); screenshots in the pull request.
- The carousel and the Projects dropdown are gone, with their tests, and no other check is lost. Check: the review search for lines a test file lost (`docs/PROMPTS.md`) lists only theirs.
- The Lighthouse budgets in `lighthouserc.mjs` hold. Check: CI's Lighthouse job.
- Every animation respects reduced motion (`docs/CONTEXT.md` section 7). Check: looked at with reduced motion on.
- The case-study pages share the new header, type and footer, and end with the next project as its cover, with room above the footer. Check: the next-project browser test; screenshots in the pull request.
- Day's muted text reaches 7:1 on the cream page, Apple's aim for small text. Check: a browser test that measures it.
- Light text on navy (all of Night, and the band in Day) is set at grade -25, and paragraphs avoid a lone last word (`text-wrap: pretty`). Check: browser tests for both.

## 4. Non-goals

- New content: the owner picks the opening line and any new labels; the case studies keep their text.
- Any new package. The display typeface is not one, but changing the stack still needs its decision first (`docs/workflow/WORKFLOW.md` section 6).
- Editor fields: labels come from the stack and the kind of project; a year field in `keystatic.config.ts` is a later change, if wanted.
- The case-study page layouts beyond the shared header, type, footer and next-project ending: `docs/specs/case-study-redesign.md` took them up.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-03 | Drafted, with a mock-up of B's home page in Day and Night, desktop and phone | The owner asked for a designer-style revamp after amlan.me |
| 2026-12-03 | Approved as B; iOne projects first; a display typeface and a richer footer added; the mock-up gained typeface and opening-line options | The owner's review of the first mock-up |
| 2026-12-03 | Roboto Flex and Bodoni Moda chosen in place of Geist; the moon added to the hero; the footer combines amlan.me's and marcyen.com's | The owner's review of the second mock-up |
| 2026-12-03 | The header and hero form one band in the Night palette with stars, in both themes, apart from the sections below; the opening line is "I design and build web apps, from first sketch to production."; Watermelon UI is used for inspiration only, no code or packages; the typefaces are recorded as ADR-0001 | The owner's review of the third mock-up |
| 2026-12-03 | Built on `feature/editorial-redesign`. Two criteria changed in section 3: the opening takes three lines at most from 1280 px up (was two), and the header shows Manila's local time while the switch shows the active theme (was the time and the current phase). Section 1 now says the palettes follow the visitor's clock | The owner approved the three-line opening in the mock-ups; the colours follow the visitor's clock (`src/components/theme.ts`), not Manila's, so a phase beside Manila's time could contradict them |
| 2026-12-03 | After the owner's review of PR #32: Roboto Flex alone (ADR-0002 replaces ADR-0001); the hero is the line "From first sketch to production." with nothing under it; the footer drops the contact line and colophon and keeps the name, the links, the email, the copyright and the moon's credit; a round Back to top button; the icon pill switch again; richer labels beside each project. Section 3 changed to match | The owner's review of the built pages |
| 2026-12-04 | The editor's toolbox Logo and role Stack fields are gone, with their values in `content/toolbox.json` and `content/experience.json` (T-9) | Neither has shown on the site since this redesign; the owner chose to remove them |
| 2026-12-04 | Section labels stick from 1280 px; covers with a phone screen show it alone below 640 px; the band has its own deeper navy; Night dims and edges the covers' screens; the page keeps focus clear of Back to top. Section 3 changed to match (F-2) | The owner picked the top five ideas of `docs/research/portfolio-look.md` |
| 2026-12-04 | Each cover's colour is its project's own pick (a "Cover colour" field); Day's muted text reaches 7:1; the footer name fills 96% of its container; a case study ends with the next project as its cover. Section 3 changed to match (F-3). The cover morph (idea 9) was built and taken out: Next resets the scroll after React captures the new page, so on a long page the cover flew off-screen (F-5) | The owner picked ideas 6 to 10 of `docs/research/portfolio-look.md` |
| 2026-12-04 | A shorter phone header; captions over the header and footer columns, with Manila's time in the footer; the band holds while the sections slide over it; Night's grade; paragraphs that avoid a lone last word. Section 3 changed to match (F-6). The rule that the sections below the hero stay still now means they never animate: they scroll over the band | The owner chose to build every remaining idea of `docs/research/portfolio-look.md`, and picked the band over scroll-revealed covers |
| 2026-12-06 | Related adds F-6 and the components that now hold the label-left sections and covers (`section.tsx`, `labels.tsx`, `cover.tsx`); section 2 says Geist was the typeface CONTEXT named then | Related omitted them, and `docs/CONTEXT.md` section 2 now names Roboto Flex |
| 2026-12-06 | The opening's criterion names the editor's Headline fields, with today's words as the example | Its browser test reads them from the content, so an editor save of the headline no longer turns CI red (T-22) |
| 2026-12-07 | The footer's second column keeps the links' left edge when it sits under them, and is right-aligned beside them | On a phone the right-aligned column zig-zagged under the links (audit UX-16, T-25) |
| 2026-12-08 | The Lighthouse criterion names `lighthouserc.mjs` | The config became JavaScript so it measures the first case study in the content's order (T-31) |
| 2026-12-08 | The switch's criterion says it shows the chosen option, which holds with storage blocked and turns other tabs at once | It showed Auto after Day was picked with storage blocked, and another tab's page waited a minute (audit DEV-2, EGM-CD-15, T-26) |
| 2026-12-08 | Related and the typeface's criterion cite ADR-0007 | ADR-0007 replaces ADR-0002 and records the width and grade axes (audit EGM-CD-9, T-27) |
| 2026-12-08 | The pick names what B takes from the reference and what it keeps; A's "designed read" goes; the band's criterion is two sentences | "The designed read" was a judgement, not a reason, and the criterion's three clauses each had a distant "it" (audit EGM-ST-11, EGM-ST-13, T-27) |
