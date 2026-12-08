---
status: Replaced by ADR-0007
date: 2026-12-03
who: Owner, 2026-12-03 (review of PR #32, the editorial redesign)
---

# Roboto Flex alone sets the whole site

The site sets all its text in Roboto Flex, loaded through `next/font/google` with its width axis, and no longer uses Bodoni Moda. This replaces ADR-0001: the part still in force is that Roboto Flex is served from the site itself, so the security policy's `font-src 'self'` stays. The detail is in `docs/CONTEXT.md` section 2.

## Why

Reviewing the built redesign, the owner did not like the secondary typeface and asked for Roboto Flex everywhere. One variable family still gives the contrast the headlines need (thin against heavy and wide), and dropping Bodoni removes about 100 KB of fonts from every page, which helps the home page's thin Lighthouse margin (T-10).

## Options considered

- **Keep Bodoni Moda for reading text (ADR-0001):** the owner did not like it on the built pages.
- **Another serif for reading text:** not asked for; one family keeps the page calmer and lighter.

## Revisit when

Long reading text (the case studies) feels flat in one family, or the owner asks for a second typeface again.
