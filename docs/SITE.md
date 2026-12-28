# The site

The one description of the whole site: who it is for, its pages, what each shows, what every page shares, and what it never does. Each line points to the home of its details (a brief, a spec, a decision, a file or a test) rather than repeating them, so a change is made there and this file changes only when the site's shape does.

**Status:** Current (2026-12-28), written from the code, the briefs and the tests, with the owner's answers to its questions (section 10).

## 1. What it is, and who it is for

Christian Jose's portfolio at https://www.cjose.dev (`docs/CONTEXT.md` section 1): the Hoshi projects, each with a case study, and the work built at iOne Resources, shown without links to its private code. The role, location and headline the visitor first reads come from `content/site.json`.

- **Readers:** hiring managers and recruiters first (the owner, 2026-12-28), some outside the field, who scan rather than read; then technical readers who open the code and the decision records (`docs/research/developer-portfolios.md`, "What hiring managers look for").
- **What a visit leads to:** an email to the owner, from the footer's email link, the site's only contact (the owner, 2026-12-28).
- **What it proves:** shipped products, with the numbers that back them (`docs/facts/`), the decisions behind them, and a site that holds itself to the same standard (section 5).

## 2. Pages

| Page | Address | What it shows | Its details |
| --- | --- | --- | --- |
| Home | `/` | The band, Selected work, Experience, Toolbox and the footer (section 3) | `docs/specs/editorial-redesign.md`, `src/app/(site)/page.tsx` |
| Case study | `/projects/<address>`, one per file in `content/projects/` | One project's story, proof and screens (section 4) | `docs/specs/case-study-redesign.md`, `src/app/(site)/projects/[slug]/page.tsx` |
| Accessibility statement | `/accessibility` | What the site promises and how each promise is checked | `src/app/(site)/accessibility/page.tsx`, its numbers in `docs/facts/accessibility.md` |
| Not found | Any unknown address; an unknown case study answers 404 from the start (`src/proxy.ts`) | A way back to the home page, and every case study with its labels and tagline | `docs/specs/portfolio-ideas.md`, idea 3; `src/components/missing-page.tsx` |
| Editor | `/keystatic` | The owner's forms for the content (section 7) | `docs/specs/live-editor.md` |
| For machines | `/sitemap.xml`, `/robots.txt`, a link-preview image for the home page and each case study, the icons | What search engines and link previews read | `src/app/sitemap.ts`, `src/app/robots.ts`, the `opengraph-image.tsx` files in `src/app/(site)/`, `src/app/icon.tsx`, `src/app/apple-icon.tsx` |

A new case study needs no code change: its file in `content/projects/` and its screenshots, the two lines in `content/site.json` that count the projects, and a sheet in `docs/facts/` for any Facts; the sitemap and the browser checks pick it up (`docs/specs/live-editor.md`, AC-22).

## 3. The home page, top to bottom

1. **Header:** the name with its star; Work, Experience and Toolbox; under Contact the profiles and Email; Manila's time with the theme switch. On a phone the name and the switch share a row, the links wrap below, and the time moves to the footer (`src/components/site-header.tsx`).
2. **The band:** the header and the hero in Night's palette with stars and the moon, in both themes, holding at the top while the sections scroll up over it (the **Band** in `docs/GLOSSARY.md`; its height in `docs/specs/band-height.md`). The hero is the role and location, then the one headline, with nothing under it (`docs/specs/editorial-redesign.md`).
3. **Selected work** (`#work`): its line from `content/site.json`, then the work at iOne Resources (each a cover and its labels, with a live link where it has one, never code), then the owner's projects (each cover opens its case study, with Live site and Code beside it). Files: `content/work/` and `content/projects/`.
4. **Experience** (`#experience`): the roles, newest first, each with its highlights (`content/experience.json`).
5. **Toolbox** (`#toolbox`): the tools in groups, each naming the projects whose stack uses it (`content/toolbox.json`, matched by `usedIn` in `src/content/index.ts`).
6. **Footer** (`#contact`): the large name, then the page links and the accessibility statement, the profiles, the location with Manila's time, the email link with a Copy button where the browser has a clipboard, the copyright and the moon's credit (`src/components/site-footer.tsx`).

## 4. A case study, top to bottom

Each section shows only once it has content, and "On this page" is drawn from the same list, so no link leads to a missing section (`docs/specs/last-portfolio-ideas.md`, idea 2).

1. **Top:** a way back to the project on the home page; the name (the page's one `<h1>`), the tagline, the Facts (each number found in its sheet in `docs/facts/`), the labels, and the cover on its tint, with Live site and Code as text links.
2. **On this page:** links to the sections below.
3. **Overview:** the summary, Live site, Code, and the stack.
4. **My role, The problem, Outcome and what I learned:** the owner's words, each shown once written (the owner's task in `docs/ROADMAP.md`).
5. **What it does:** the features.
6. **Decisions:** each choice, linking its decision record in the project's repository where it has one (`docs/specs/last-portfolio-ideas.md`, idea 8).
7. **How it fits together:** an optional diagram in numbered tiers.
8. **Screens:** the desktop screenshots, each with its phone version in the corner.
9. **On a phone:** the phone screenshots beside their captions.
10. **Next project:** the next case study's cover.

## 5. On every page

- **Day and Night:** the palettes, the clock that picks one, and the switch (Auto, Day, Night) are defined in `docs/GLOSSARY.md`; a choice holds across visits (`src/components/theme.ts`) and turns other open tabs at once (`src/components/theme-switch.tsx`).
- **Getting around:** a skip link on the first Tab, a round Back to top button once the header leaves the view, and a note for screen readers on every link that opens a new tab.
- **Look:** Roboto Flex alone (`docs/adr/0007-roboto-flex-width-and-grade.md`), six text sizes, three large gaps and one motion curve (`docs/specs/type-scale.md`); every animation respects reduced motion (`docs/CONTEXT.md` section 7).
- **Accessibility:** WCAG 2.2 AA in Day and Night, checked with axe (`docs/CONTEXT.md` section 8).
- **Speed:** every page is prerendered; the home page's JavaScript holds its budget (`docs/specs/lighter-home-page-js.md`), and the home page and a case study meet the Lighthouse budgets in `lighthouserc.mjs`.
- **Search and link previews:** every page names its own address on www as its canonical one (T-18), each page has a preview card, and the home page alone carries JSON-LD (`docs/adr/0006-json-ld-on-the-home-page.md`).
- **Security:** the headers and the content security policy are in `next.config.ts`, HSTS comes from Vercel (`docs/CONTEXT.md` section 9).

## 6. Content

- Which file holds each piece of content, and which editor field changes it: `README.md`, "Where things are"; the fields and their rules: `keystatic.config.ts`.
- The rules every entry keeps (fictional data in screenshots, their sizes, every number sourced, alt text): `docs/CONTEXT.md` section 8.
- What is still the owner's to write or retake: the "Now" block of `docs/ROADMAP.md`.

## 7. The editor

Keystatic at `/keystatic` edits the content and screenshots: on this computer it writes the files, and on the live site, after a GitHub sign-in, each save is a commit to the branch the editor has open, `main` unless the owner picks another, and goes live once CI passes. Pencils beside the content open its form for the signed-in owner, and visitors never see them. Its rules, tests and open questions: `docs/specs/live-editor.md`.

## 8. What the site never does

- **No database, forms or analytics:** every page is prerendered (`docs/CONTEXT.md` section 1).
- **No personal data taken:** the email is a `mailto:` link (`docs/CONTEXT.md` section 9).
- **No links to iOne's code, and no client names** beyond the public-sector projects and the tools in Experience (`docs/CONTEXT.md` section 1).
- **No blog** (the owner, 2026-12-28).
- **Dropped by the owner on 2026-12-13** (`docs/research/developer-portfolios.md`, the ideas table): an About section with a portrait (idea 4), link previews in the site's own look (idea 5), a closing line inviting contact, with availability (idea 6), a "How this site is built" page (idea 9), a résumé link (idea 12), and recommendations from colleagues or clients (idea 16).

## 9. When it is complete

The site is complete when every case study has its role, problem and outcome; the iOne Helpdesk screenshot and the Hoshimono cover are retaken (T-37, T-40); and the open questions below are answered. From then on it changes through the monthly check (`docs/workflow/WORKFLOW.md` section 4, step 8), the owner's content, and the backlog rows that wait on an event.

## 10. Open questions

| ID | Question | Who answers | Outcome |
| --- | --- | --- | --- |
| Q-1 | Who should the site serve first: hiring managers and recruiters, clients who might hire the owner directly, or other developers? | Owner | Answered 2026-12-28: hiring managers and recruiters first (section 1) |
| Q-2 | What should a visit lead to: an email, a look at the code, or something else? | Owner | Answered 2026-12-28: an email (section 1) |
| Q-3 | Anything to add to section 8's never-built list, such as a blog, writing, or another language? | Owner | Answered 2026-12-28: no blog (section 8); nothing else added |
| Q-4 | Is section 9's list what "complete" means? | Owner | Answered 2026-12-28: yes, section 9 as written |

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-28 | Section 7: the pencils open their forms on the live site too | T-43 fixed |
| 2026-12-28 | Q-3 and Q-4 answered: no blog, and section 9 stands; the draft label goes | The owner's answers |
| 2026-12-28 | Q-1 and Q-2 answered: hiring managers and recruiters first, and a visit leads to an email | The owner's answers |
| 2026-12-28 | Written, as a draft, from the code, the briefs and the tests | The site had no single description; the owner asked for one (`docs/specs/live-editor.md` came with it) |
