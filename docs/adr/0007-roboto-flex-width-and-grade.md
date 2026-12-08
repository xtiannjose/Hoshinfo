---
status: Active
date: 2026-12-08
who: Owner, 2026-12-08 (the plan for audit batch 8, T-27, audit EGM-CD-9), recording the axes chosen on PR #32 (2026-12-03) and under F-6 (2026-12-04)
---

# Roboto Flex alone, with its width and grade axes

The site sets all its text in Roboto Flex, loaded through `next/font/google` and served from the site itself, so the security policy's `font-src 'self'` stays. Besides its weight it loads two axes: width (`wdth`), for the heavy, extra-wide styles, and grade (`GRAD`), for light text on navy at grade -25 (`--grad` in `src/app/globals.css`); no others. This replaces ADR-0002, whose part still in force is everything else it says: Roboto Flex alone, no second typeface, and no Bodoni Moda.

## Why

- **One family:** the owner's call on PR #32 (ADR-0002) stands: one variable family gives the contrast the headlines need, thin against heavy and wide.
- **Every axis is preloaded bytes:** the font is preloaded, and every preloaded byte delays the hero on a slow phone. With the optical-size axis (`opsz`) the file was 192 KB, and the home page failed its Lighthouse budget on PR #32 (0.84 against 0.85, with the moon queued behind about 290 KB of fonts). Width alone made it 58 KB (commit `e60063e`).
- **Grade, measured first:** the same text looks heavier light on dark, and a negative grade evens it without changing any width or line break (idea 16 of `docs/research/portfolio-look.md`, built as F-6). It took the preloaded Latin file from 59.5 to 81.9 KB, and the home page's largest paint stayed level (local Lighthouse, five runs each: 3,527 ms without, 3,541 ms with), since the moon was then fetched ahead of the font (commit `e70a0b0`).

## Options considered

- **Keep the optical-size axis:** it shapes the letters to their size, but its 192 KB file was most of the fonts that kept the home page under its Lighthouse budget.
- **No grade axis:** 22 KB less, but light text on navy reads heavier than dark text on cream.

## Revisit when

Lighthouse finds the preloaded font holding back a page's largest paint, or the owner asks for another axis or a second typeface.
