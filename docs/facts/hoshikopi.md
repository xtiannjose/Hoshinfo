# Hoshikopi: fact sheet

Where the numbers on Hoshikopi's case study (`content/projects/hoshikopi.json`) come from. Hoshikopi is the website of an invented cafe: the menu, order-ahead pickup, a Stars loyalty card, events and a Bar Screen for the baristas.

Checked 2026-12-03 against Hoshikopi's `main` at commit 3eb0d48 (2026-11-23).

The screenshots were taken from the live site, read-only, at 1440 x 900 and 390 x 844, both at 2x: the cover on 2026-12-04, the rest on 2026-12-11, choosing pages whose pictures exist (the coffee and non-coffee menus, a drink, a pastry) or that have none (Stars, the concept page); the Night palette was picked with the site's own switch. The live site is deployed from `main`, which was at c3ba19b (2026-12-08) on 2026-12-11, though the deployed commit itself is not recorded. The pastry menu was not used: one of its photos, the Ube Pandesal, carries another site's watermark. The home, events and visit pages still show stand-in panels on the live site, so none of them is shown (the owner's pick, audit F-08).

## Stack

From `package.json` at that commit (Next and React pinned exactly, the rest caret ranges):

- Next.js 16.4.6, React 19.3.1, TypeScript 5
- Prisma 7.10.1 (`prisma`, `@prisma/client`) on PostgreSQL
- Tailwind CSS 4, Better Auth 1.7.25
- Vitest 5.1.1, Playwright 1.65.1

## Counts

- 15 decision records in `docs/adr` (0001 to 0015).
- Last green CI run on `main` (GitHub Actions run 45108802071, 2026-11-23, job "Lint, types and tests"): 575 Vitest tests passed in 73 files.
- 335 Playwright tests in 21 files: `npx playwright test --list` at that commit, counting each of its three projects (phone, desktop, cafe-wide). Playwright does not run in Hoshikopi's CI.

## Other facts on the page

- Pickup in 15-minute windows. Proof: `docs/adr/0007-pickup-windows-and-capacity.md`.
- The palette turns to Night at 18:00 (6 PM) Manila time. Proof: `docs/adr/0010-theme-follows-manila-time.md`.
- Public pages are prerendered (made ahead of time) and refresh by cache tag when Staff change the menu, hours or content. Proof: `docs/03-ARCHITECTURE.md` (rule 5, and "Prerendered" in its terms), `src/lib/refresh.ts` (checked 2026-12-11 for the case study's diagram).
