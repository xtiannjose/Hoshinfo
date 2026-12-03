---
status: Replaced by ADR-0002
date: 2026-12-03
who: Owner, 2026-12-03 (a chat, reviewing the mock-ups of the editorial redesign)
---

# Roboto Flex and Bodoni Moda replace Geist

The site sets its name, headlines, labels and navigation in Roboto Flex and its reading text in Bodoni Moda, in place of Geist and Geist Mono. Both load through `next/font/google`, which serves them from the site itself, so the security policy's `font-src 'self'` stays. The detail is in `docs/specs/editorial-redesign.md` and `docs/CONTEXT.md` section 2.

## Why

The editorial redesign (`docs/specs/editorial-redesign.md`, direction B) asks for a designer's look. Roboto Flex is variable in weight and width, so one family gives both the thin and the heavy, extra-wide styles the headlines use. Bodoni Moda is a high-contrast serif with optical sizes, so its text sizes keep thicker hairlines. Neither is Hoshikopi's (Fraunces) or Hoshimono's (Epilogue), so the portfolio does not look like one of its products. Both are free under the SIL Open Font License, and `next/font/google` downloads them at build time, so no request goes to Google (`node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md`, line 13).

## Options considered

- **Keep Geist alone:** clean, but the owner asked for something more elegant.
- **Newsreader with Geist:** readable and calm; the owner preferred Roboto Flex's contrast and Bodoni's elegance after seeing both in the mock-up.
- **Cormorant Garamond:** elegant, but its thin strokes break up on screens and in Night.

## Revisit when

Reading text in Bodoni Moda proves tiring (in Night especially), or the Lighthouse performance budget suffers from the two variable fonts.
