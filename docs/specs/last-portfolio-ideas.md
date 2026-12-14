# Brief: the last four ideas from the developer-portfolio research

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-13 |
| Related | F-9 and T-29 (`docs/archive/BACKLOG-DONE.md`); `docs/research/developer-portfolios.md`, ideas 2, 7, 8 and 14; audit EGM-IR-3, EGM-IR-9 and EGM-IR-11; `docs/specs/portfolio-ideas.md` (the first five ideas); `src/app/(site)/projects/[slug]/page.tsx`, `src/app/(site)/accessibility/page.tsx`, `docs/facts/accessibility.md`, `src/components/site-footer.tsx`, `src/components/copy-email.tsx`, `src/app/sitemap.ts`, `keystatic.config.ts`, `src/content/index.ts`, `src/content/files.check.ts`, `e2e/site.spec.ts` |

## 1. Problem

The research note (F-9) left ten ideas; the owner picked four to build and dropped the other six (2026-12-13). The four fill gaps a visitor meets:
- A case study is long, and nothing near its top says which sections follow (idea 2).
- The site checks WCAG 2.2 AA in both themes, but no page says so, or where to report a problem (idea 7).
- A Decisions item says what was chosen, but not what was weighed against it; the projects' public decision records do (idea 8).
- The only way to reach the owner is a `mailto:` link, which does nothing for a visitor with no mail app (idea 14).

T-29 lists the choices the note's plans left open for ideas 2, 7 and 8 (audit EGM-IR-11, EGM-IR-3 and EGM-IR-9). This brief settles them.

## 2. Approaches

| Idea | Pick | Not taken |
| --- | --- | --- |
| 2, "On this page" | A `<nav aria-labelledby>` between the cover and Overview, in the `Section` layout (its label left from 956 px), headed by an `<h2>` "On this page" in the label style, its links in a wrapped row, gold-underlined like the page's other text links. It lists the sections from Overview to "On a phone"; "Next project" leads away, so it is not listed. The list and the sections come from one array in the page, each entry `{ id, label, body }`, filtered by whether its body has content, so a section and its link cannot drift apart (EGM-IR-11). Not sticky. Shown at every width (the owner's pick): the sticky label names only the section in view, not what follows | A list written beside the sections with a test to catch drift: two copies of one fact. A sticky list: from 1280 px the sticky label already shows where the reader is |
| 7, accessibility statement | A page at `/accessibility`, its text in `src/app/(site)/accessibility/page.tsx`, since it describes how the site's checks work and changes with them, not in the editor. Headed "Accessibility statement", with the aim (WCAG 2.2 AA, in Day and Night) and the date it was last reviewed, then label-left sections: how it is checked (only what a browser check in `e2e/site.spec.ts` proves), known limits, and how to report a problem, which links to the footer's email so the `mailto:` link stays the page's one. It says the site aims for AA, not that it conforms: automated checks cover only part of WCAG. Its metadata names its own canonical address and Open Graph (`url`, `siteName`, title, description), since a page's `openGraph` replaces the layout's whole (`node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md`, lines 1436 to 1438, EGM-IR-3). That also drops the home page's card from `src/app/(site)/opengraph-image.tsx`, so the page carries the parent's images over through `generateMetadata`'s `parent` (`node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md`, "An inherited image disappears", and `node_modules/next/dist/docs/app/api-reference/functions/generate-metadata.md`, lines 58 to 76). A shared link shows the home page's card (the owner's pick). Each number on it has its source in `docs/facts/accessibility.md`. Linked from the footer, under the copyright line; in the sitemap and every page check through `pages` in `e2e/site.spec.ts` | Its text in a Keystatic singleton: the claims follow the code and its tests, so a change to them belongs in a pull request with the change |
| 8, decision records | An optional "Decision record" field on each Decisions item (`record`), the editor's own https `link` field in `keystatic.config.ts`, holding the record's full GitHub address at a fixed commit, so a renamed file still opens. The item then ends with a "Decision record" link (new tab, as Code is), whose accessible name reads "Decision record for" the item's title. An item with no record shows no link. A content check refuses a record outside the project's own repository (its `code`) or not at a 40-character commit. Only a record that is the item's own choice is linked; a partial match is left out (the table below) | A path per item and one commit per project, joined in code: a second field and joining logic for the same address. Linking the records' index from every item: it does not say which record answers the item |
| 14, "Copy email" | A small client component, `src/components/copy-email.tsx`, under the footer's email: a button named "Copy email address" that writes the address with `navigator.clipboard.writeText`, then shows "Copied" beside it for two seconds in a status line a screen reader hears; if the write fails it says "Could not copy" there instead. It is drawn invisible (out of the tab order and hidden from screen readers) until the page runs JavaScript and the browser has a clipboard, so no visitor meets a button that does nothing and the footer does not move when it appears. The `mailto:` link stays the page's one email link. It adds 0.64 kB gzipped to each page (the home page from 188.21 to 188.85 kB, measured on the production build in kB of 1,024 bytes, as `docs/specs/lighter-home-page-js.md` counts them since T-39) | Making the address easy to select, with no JavaScript: a click on it opens the mail app, so it cannot also select. Dropping the idea: the owner asked for it |

Idea 8's records, each in its repository's `docs/adr/` folder at that repository's `main` on 2026-12-13:

| Project, commit | Decisions item | Record |
| --- | --- | --- |
| Hoshikopi, `c3ba19b` | The server prices everything | `0002-money-as-integer-centavos.md` |
| | One door for order status | none: no record covers the transition function (ADR 0003 covers only the webhook half) |
| | Capacity under a row lock | `0007-pickup-windows-and-capacity.md` |
| | Prerendered, refreshed by tag | none: ADR 0013 is the CSP that follows from prerendering, not the choice itself |
| | Tested against a real database | none |
| Hoshimono, `72c5d4d` | Weighed items, settled fairly | `0008-weighed-items-online-and-refunds.md` |
| | The last unit sells once | none: the item is about the tests |
| | Payments behind one interface | `0003-payment-provider-interface.md` |
| | A modular monolith | `0001-modular-monolith-nextjs.md` |
| | Search on plain Postgres | `0004-postgres-prisma.md` |
| | Checked on every merge | none |
| Hoshiask, `385c7e2` | The office lives on the ticket | `0001-field-office-stored-on-the-ticket.md` |
| | Privacy that keeps the numbers | `0002-retention-removes-personal-details-keeps-tickets.md` |
| | One clock for every SLA | none |
| | No inline scripts | none: ADR 0003 covers only the backup half |
| | Tested on two databases | none |

**Pick:** each idea as above. **The owner's choice:** as above (2026-12-13): the list at every width, the home page's card for the statement, and exact records only.

## 3. Done when

Each item answers yes or no; once built, these bind like a spec's criteria (`docs/workflow/WORKFLOW.md` section 4, step 2).

- A case study's "On this page" names each of its sections in the page's order, and each link lands on its section; a section the case study does not show is not listed. Check: `e2e/site.spec.ts` > "a case study's On this page lists its sections in order, and each link lands on its section".
- `/accessibility` loads at four widths with no errors and no sideways scroll, has its preview and icon, passes axe in Day and Night, and is in the sitemap. Check: `e2e/site.spec.ts` > "accessibility (WCAG 2.2 AA)", "robots.txt and the sitemap list the case studies, not the editor", and the "every page" checks, through `pages`.
- Every page names its own address as its canonical address and `og:url`, so a new page cannot inherit the home page's. Check: `e2e/site.spec.ts` > "every page names its own address as canonical and og:url".
- Every page's footer, the 404 page's too, links to the accessibility statement. Check: `e2e/site.spec.ts` > "the footer links to the accessibility statement".
- Each number on the accessibility statement has its source in `docs/facts/accessibility.md`. Check: read in the review pass.
- A Decisions item with a record links it in a new tab, named with the item's title; one without shows no link. Check: `e2e/site.spec.ts` > "a Decisions item links its decision record when its file names one".
- A record outside the project's own repository, or not at a full commit, fails the content check with the file's name. Check: `src/content/files.check.ts` > "a decision record is in the project's own repository, at a fixed commit".
- Each record in the table above opens at its commit. Check: `gh api` on each address, once, in the pull request.
- The footer's Copy button puts the email address on the clipboard and says "Copied"; a refused write says "Could not copy"; the `mailto:` link stays the page's one email link. Check: `e2e/site.spec.ts` > "the footer's Copy button puts the email address on the clipboard and says so".
- Without a clipboard the footer shows no Copy button. Check: `e2e/site.spec.ts` > "without a clipboard the footer shows no Copy button".
- The case study's top, the accessibility statement and the footer look right at 375, 768 and 1280 px. Check: screenshots in the pull request.
- The Lighthouse budgets hold. Check: CI's Lighthouse job.

## 4. Non-goals

- Ideas 4, 5, 6, 9, 12 and 16 of the note: dropped by the owner (2026-12-13).
- A statement that the site conforms to WCAG 2.2 AA: that needs a full manual audit, which no one has done.
- Records for the Decisions items that have none: writing them is each project's work, not this site's.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-13 | Drafted | The owner picked ideas 2, 7, 8 and 14 and dropped the rest (F-9, T-29) |
| 2026-12-13 | Approved: the list at every width, the home page's card, exact records only | The owner's choices |
| 2026-12-13 | Built. The statement lists only the checks a browser test proves (no test measures text over the moon) and sends a report to the footer's email; it carries the home page's card over from its parent; the record field is the editor's https `link` field; the Copy row is drawn invisible until it works, not left out, so the footer does not move | What building showed: a page's own `openGraph` drops the inherited image, a second `mailto:` link would break the one-email-link check, and a row added after hydration shifts the footer |
