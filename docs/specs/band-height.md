# Brief: the band's height on laptop screens

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-08 |
| Related | T-25; audit F-07 (UX-1); `docs/specs/editorial-redesign.md` (the band and the moon); `src/app/(site)/page.tsx` (`Hero`); `src/app/globals.css` (`.band`, `.band-hold`) |

## 1. Problem

On common laptop screens the home page's first screen shows the header and the band, but no work: the band's height follows the moon (`min-h-[clamp(320px,52vw,780px)]`, the moon `w-[clamp(200px,48vw,720px)]`), not the screen. At 1280×800, 1366×768, 1440×900 and 1536×864 the "Selected work" label starts below the fold, so a recruiter's first look says who the owner is but not what they build. Phones are fine: the first project's title is at 0.91 screens at 375×812.

## 2. Approaches

Each was tried on the build by injecting its CSS into the page (a throwaway Playwright script, from 1024 px only; phones unchanged), with the header at 190 px. "In view" means the item's top is above the fold; the moon stays whole inside the band in all of them.

| Screen | Today | A: band fits the screen | B: band follows the width | C: A with a tighter hero |
| --- | --- | --- | --- | --- |
| 1280×800 | nothing; moon 614 px | label; moon 447 px | label; moon 461 px | label and first title; moon 319 px |
| 1366×768 | nothing; moon 656 px | label; moon 411 px | nothing; moon 492 px | label and first title; moon 283 px |
| 1440×900 | nothing; moon 691 px | label; moon 540 px | label; moon 518 px | label and first title; moon 412 px |
| 1536×864 | nothing; moon 720 px | label; moon 500 px | nothing; moon 553 px | label and first title; moon 372 px |
| 1920×1080 | label; moon 720 px | label; moon 714 px | label; moon 691 px | label and first title; moon 586 px |

"Label" is the "Selected work" label; "first title" is the first project's name, with the label, its intro line and the "At iOne Resources" group above it. In none of them does the first cover's picture reach the first screen on a laptop: the hero's own padding and two-line headline need about 460 px.

| Approach | For | Against |
| --- | --- | --- |
| A: from 1024 px, the band is no taller than the screen minus the header and a 7rem peek (`min(clamp(320px,52vw,780px), calc(100svh - 190px - 7rem))`), and the moon follows the band | The moon stays large (411 to 714 px); the band still fills a tall screen as today; one rule in `Hero` | Only the label's top line reaches a laptop's first screen (34 px of it at 1280×800), not the intro line or a project; the header's 190 px is written into the rule |
| B: from 1024 px, the clamp's middle term drops from 52vw to 40vw, and the moon from 48vw to 36vw | Smallest change; no screen height in it | Misses on wide but short screens (1366×768, 1536×864), which are the most common laptop sizes; a tall screen gets a shorter band for nothing |
| C: A with a 15rem peek (built with 16rem), and the hero's top and bottom padding held to 7% of the screen's height | The label, the intro line ("Two I build at iOne Resources, and three products of my own...") and the first project's title reach the first screen on every laptop size tried | The hero is tighter, and the moon shrinks most: at 1366×768 it is 283 px, mostly past the right edge, a sliver rather than a moon |

A fourth answer is to keep today's band: it is the site's signature, the work is one scroll away, and the header's "Work" link jumps there.

**Pick:** C, because it is the only one that shows what the owner builds on a laptop's first screen, which is what F-07 asks; if the small moon at 1366×768 is too high a price, A keeps the look and at least signals the work below. **The owner's choice:** C (2026-12-07), after the screenshots.

### Correction: browser windows, not screens

The table above measured whole screens. A browser window is shorter: about 128 px less, for Chrome's tab strip and toolbar and the Windows taskbar (an estimate). In those windows C, as first built, left the moon 3 px on screen at 1366×640, as its width came from the window's height with no floor and its right offset (up to -10vw) did not shrink with it. So the owner chose again (2026-12-07) between C fixed, keeping today's band, and a band with a 420 px floor, and picked **C fixed**:

- from 1024 px the band is no taller than the window minus the header and a 256 px (16rem) peek, never under 320 px, with the hero's padding held to 7% of the window's height;
- the moon takes the band's height (less its top offset above and below), never under 200 px wide, and sits a quarter past the right edge at any size.

| Window | Today | C fixed |
| --- | --- | --- |
| 1280×672 | nothing; moon 614 px | label and intro line; moon 269 px, 202 px on screen |
| 1366×640 | nothing; moon 656 px | label and intro line; moon 265 px, 199 px on screen |
| 1440×772 | nothing; moon 691 px | label, intro line and first title; moon 268 px, 201 px on screen |
| 1536×736 | nothing; moon 720 px | label, intro line and first title; moon 259 px, 194 px on screen |
| 1920×952 | label; moon 720 px | label, intro line and first title; moon 442 px, 332 px on screen |

## 3. Done when

For C fixed:

- From 1024 px, in windows of 1280×672, 1366×640, 1440×772 and 1536×736, the "Selected work" label starts above the fold, and from 1440×772 the first project's name does too. Check: `e2e/site.spec.ts` > "a laptop window's first screen reaches the work below the band", at those four windows; how far the name sits depends on the intro line's length, which the editor sets.
- In those windows the moon is at least 200 px wide, with at least 70% of its width on screen. Check: the same test. It stays whole inside the band by construction: from 1024 px its box is the band's height less its top offset above and below.
- The moon's `sizes` stays within 0.9 to 1.3 of its drawn width. Check: `e2e/site.spec.ts` > "every image's sizes match the width it is drawn at" (seven widths at 900 px tall), and a one-off run at eight windows from 1024×600 to 3840×1000. It assumes a two-line headline: one edited to three lines grows the band, and the moon is then drawn larger than `sizes` says.
- Below 1024 px nothing changes. Check: the browser tests at 360, 375, 390 and 768 px, and screenshots.
- The headline keeps 4.5:1 contrast where it crosses the moon in both themes, and the band still holds while the sections slide over it, except with reduced motion. Check: screenshots in Day and Night and with reduced motion at 1280 and 1366 px.
- The Lighthouse budgets hold. Check: CI's Lighthouse job.

## 4. Non-goals

- The header's height (190 px from 1024 px): a one-row header would free more room, but the header's columns and captions are decided in `docs/specs/editorial-redesign.md`.
- The hero's words: "From first sketch to production." with nothing under it is the owner's decision (`docs/specs/editorial-redesign.md`, changes of 2026-12-03); a "web apps" word in the role line is a copy change the owner holds (F-1).
- Phones, which already show the first project's title on the first screen.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-07 | Brief written, with three approaches measured on the build | T-25, audit F-07 (UX-1) |
| 2026-12-07 | Built as C with a 16rem peek in place of 15rem, the header's 190 px written into the rule | At 1536×864 the first project's name ended 3 px below the fold with 15rem; a taller header fails the browser test |
| 2026-12-07 | Re-measured in browser windows; rebuilt as C fixed: a 320 px floor, the moon sized to the band and a quarter past the edge; Done when follows the tests | The code review found the moon all but gone in a 1366×640 window; the owner chose C fixed |
| 2026-12-07 | The peek written as 256 px, and the moon's `sizes` in `svh` like the band; Done when says what the CSS guarantees and what the test checks | Second code review: `sizes` and the band disagreed under a larger root font or with Safari's toolbars, and the test's moon checks passed by construction |
| 2026-12-08 | The Check lines name their tests as `` `file` > "title" ``, so the spec check finds a renamed or deleted one | T-28 (audit DOCS-7) |
