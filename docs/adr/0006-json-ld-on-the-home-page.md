---
status: Active
date: 2026-12-07
who: Owner, 2026-12-07 (a chat with Claude, audit batch 6, T-24: "Yes, with ADR-0006")
---

# The home page names the site and its owner in JSON-LD, read from the content

The home page carries one `application/ld+json` block: a `WebSite` (its name and address) and a `Person` (name, web address, role, home location as a named place, and the GitHub and LinkedIn profiles as `sameAs`). Every value is read from `content/site.json`, so an edit in the editor keeps it current, and it states nothing the page does not already show. No other page has one.

## Why

Google picks a site's name from its home page, and of the signals it reads, `WebSite` structured data "is most important, if you want to specify a preference" (https://developers.google.com/search/docs/appearance/site-names, read for the audit of 2026-12-05); the site had none (audit PERF-SEO-4). "Christian Jose" is a common name, and `sameAs` is how structured data ties the page to the owner's GitHub and LinkedIn. Next's guide puts the block in the page as a `<script type="application/ld+json">`, with `<` escaped so the content cannot close the tag (`node_modules/next/dist/docs/app/guides/json-ld.md`). The browser never runs a data block, so the Content Security Policy stays as it is.

## Options considered

- **No structured data:** Google keeps guessing the site's name, and nothing machine-readable links the site to the owner's profiles.
- **A block on every page:** Google reads the site name from the home page only, and a case study's own metadata already says what it is.
- **Values written into the code:** they would drift from what the editor changes.

## Revisit when

Google changes how it reads site names, or the site gains a page about the owner that would suit the `Person` better.
