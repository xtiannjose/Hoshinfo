# Brief: A type scale and spacing tokens

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-08 |
| Related | F-4 (`docs/archive/BACKLOG-DONE.md`), idea 15 of `docs/research/portfolio-look.md`, `src/app/globals.css`, every component in `src/components/` and `src/app/(site)/`, `eslint.config.mjs` |

## 1. Problem

The site sets about 15 font sizes (12, 12.5, 13, 14, 15, 16, 18, 19, 20, 22 px, `text-4xl` and `text-5xl`, three clamps and the footer's container sizes) and gives each large gap its own clamp (sections 56 to 96 px, home groups 64 to 104 px, home entries 56 to 88 px, case-study blocks 40 to 72 px). Similar elements differ by a pixel or two between the home page and a case study, and a new element has no rule for its size. The research (idea 15) cites Material's type scale and NN/g's "few sizes" advice.

## 2. Approaches

None adds a package. Tailwind 4.3.5 already supports both kinds of token: a `--text-<name>` step can carry its own line height, letter spacing and weight (`node_modules/tailwindcss/dist/lib.js`, line 12, `resolveWith(…, ["--text"], ["--line-height", "--letter-spacing", "--font-weight"])`). A `--spacing-<name>` token works in every gap, padding and margin class (same line, `l("gap", ["--gap", "--spacing"], …)` and `["--padding", "--spacing"]`). And `--text-*: initial` clears Tailwind's own sizes (same file, line 3, `clearNamespace`).

| Approach | For | Against |
| --- | --- | --- |
| A: Six named steps by role, three spacing tokens | One place to tune every size; the names say what a size is for (`text-label`, `text-body`), so the home page and the case study can't drift apart; each step carries its line height and tracking, so these stop being repeated per element. Tailwind's own sizes are cleared, and a lint rule refuses a font size written in pixels, so the scale holds | The biggest diff: every component changes. Sizes move visibly: 15 px text goes to 14 or 16, 13 px to 12 or 14, the tagline 20 to 18, the hero's largest size 88 to 80, the case-study name's 72 to 80 |
| B: Tailwind's own steps | Snap every pixel size to the nearest of `xs`, `sm`, `base`, `lg` and `xl`, with two tokens for the large clamps and the same three spacing tokens; no new names for small text, and a smaller diff | Tailwind's 13 sizes stay available, so new sizes creep back in; line height and tracking are still written on each element; the names say a size, not a role |
| C: Skip | No work | Idea 15 stays undone, and the sizes keep drifting |

**Pick:** A, because the point of idea 15 is that a size is chosen once. B leaves Tailwind's 13 sizes and the per-element tracking in place, so the drift comes back with the next change. **The owner's choice:** A (2026-12-04).

### The steps (approach A)

Sizes in px at the default 16 px root; written in `rem` in `globals.css`. Weight stays on the element where it differs by use (the hero is light at 250, the case-study name extra bold at 800).

| Step | Size | Line height | Tracking | Takes over |
| --- | --- | --- | --- | --- |
| `display` | `clamp(40px, 5.6vw, 80px)` | 1.02 | -0.01em | The hero headline (now 42 to 88), the case-study name (40 to 72), the 404 heading (36, then 48) |
| `title` | `clamp(26px, 2.4vw, 36px)` | 1.05 | -0.01em | Project names on the home page, the next project at a case study's end (unchanged) |
| `lead` | 18 | 1.6 | none | The case study's summary and section text, the tagline (now 20), role titles (19), tool names, the footer email, the 404 lead |
| `body` | 16 | 1.6 | none | Home summaries, links rows, the header's columns and the footer's text (now 15), section lines (15), the back link |
| `small` | 14 | 1.6 | none | Periods, bullets, figure captions, architecture details, button text, skills' "where", the footer's links and credit (now 13) |
| `label` | 12 | 1.33 | none | The small captions over header and footer columns, the chips (12.5), the architecture badges, the skills group headings (13) |

No text is set in caps but the two wordmarks, and lowercase is never letterspaced, so no step carries tracking but the two large ones. Section headings (now 15 px) become `small`. Elements that need a tighter line (the tagline's `leading-snug`) keep their own `leading-*` class, which wins over the step's line height (same file, line 12, `var(--tw-leading, …)`).

### The spacing tokens (approach A)

| Token | Value | Takes over |
| --- | --- | --- |
| `section` | `clamp(56px, 6vw, 96px)` | Each section's top and bottom padding, the gap between the home page's groups (now 64 to 104) and between its entries (56 to 88) |
| `group` | `clamp(40px, 5vw, 72px)` | The case study's gap after its cover, the footer name's top, and the fixed 40 and 48 px gaps between blocks inside a section |
| `row` | `clamp(24px, 3vw, 44px)` | The gap between a section's label and its content on a phone, the 24 to 32 px row gaps in grids, the footer name's bottom |

Gaps inside one block (a heading to its text, a title to its cover, the 404 page's own spacing) keep Tailwind's 4 px steps, which are already a scale. No token is called `block`: Tailwind 4.3 sizes `inline-*` from the spacing tokens (`node_modules/tailwindcss/dist/lib.js`, line 12, `["inline", ["--spacing", "--container"], "inline-size"]`), so `--spacing-block` would give `inline-block` a second meaning.

## 3. Done when

- `src/app/globals.css` defines the six `--text-*` steps, each with its line height, the three `--spacing-*` tokens, and clears Tailwind's own sizes with `--text-*: initial`. Check: the build.
- No class in `src/` sets a text value of its own (a size or colour in brackets or parentheses) or uses one of Tailwind's own size names, except the two wordmarks (non-goals). Check: a `no-restricted-syntax` rule in `eslint.config.mjs`, run by `npm run lint`, with its own unit test (`src/app/type-scale.test.ts` > "a text value of its own, or Tailwind's own size, is refused", "the scale's steps, the colour tokens and other text- utilities pass"). Inline styles are not checked; only the social card has them.
- Nothing is set in caps but the two wordmarks: the captions, section labels and the hero's first line are in sentence case. Check: `e2e/site.spec.ts` > "nothing is set in caps but the two wordmarks: the captions and section labels are in sentence case".
- No section, group or block gap is a clamp of its own; each uses `section`, `group` or `row`. Check: a search for `-[clamp(` in `src/` finds only the hero band and its moon.
- The hero headline still fits in three lines at 1280 px, and every other browser check passes. Check: `npm run test:e2e`, with `e2e/site.spec.ts` > "one headline, three lines at most from 1280 px, and nothing under it".
- axe passes in Day and Night, and the Lighthouse budgets hold. Check: `e2e/site.spec.ts` > "accessibility (WCAG 2.2 AA)"; CI's Lighthouse job.
- Home, a case study and the 404 page look right at 375, 768 and 1280 px, in Day and Night. Check: before and after screenshots in the pull request.
- The comment on `--muted` in `globals.css` names the new small sizes (12 to 18 px), and `docs/CONTEXT.md` section 7 says the type scale and spacing live in `globals.css`. Check: read in review.

## 4. Non-goals

- The two wordmarks: the header's brand and the footer's name are sized to their own space (the footer's to its container, in `cqi`), not read as text.
- The social card (`src/components/og-card.tsx`), an image with its own sizes.
- The hero band's padding and the moon's size and place, which are set to the band, not to the page's rhythm.
- Colours, the typeface and its axes (ADR-0007), and the copy.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-04 | Drafted with three approaches, A recommended | The last of F-4: the owner chose to build every idea of `docs/research/portfolio-look.md` |
| 2026-12-04 | Approved as A; the middle spacing token is `group`, not `block` | The owner's choice; `block` clashes with `inline-block` |
| 2026-12-04 | Built on `feature/f4-type-scale`. `label` carries no tracking: caps take `tracking-caps` wherever they are, so the mixed-case chips stay unspaced. The footer's links are `small`, not `label`, so they stay larger than the captions over them. The lint rule is in `eslint.config.mjs`, refuses every bracketed or parenthesised text value (the review pass found sizes in `rem`, `min()` and `length:` that a narrower rule let through), and has a unit test; the docs give no sample class, since Tailwind builds CSS from any it finds | Butterick: letterspace caps only; the captions and links kept apart by size |
| 2026-12-06 | Related points at F-4 in `docs/archive/BACKLOG-DONE.md` instead of `docs/BACKLOG.md` | F-4 is archived |
| 2026-12-08 | The non-goals cite ADR-0007 for the typeface and its axes | ADR-0007 replaces ADR-0002 and records them (audit EGM-CD-9, T-27) |
| 2026-12-08 | `clearNamespace` is cited at line 3 of Tailwind's `lib.js`; the `--muted` criterion says 12 to 18 px | Line 12 does not hold it, and the comment and its test say 12 to 18 px (audit EGM-CD-6, EGM-CD-10, DOCS-6, T-27) |
| 2026-12-08 | The Check lines name their tests as `` `file` > "title" ``, so the spec check finds a renamed or deleted one | T-28 (audit DOCS-7) |
| 2026-12-14 | Nothing is set in caps but the two wordmarks, and the `--tracking-caps` token is gone | An unslop audit found caps with wide tracking over every caption, which read as a template; the owner chose sentence case |
