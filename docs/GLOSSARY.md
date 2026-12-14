# Glossary

One name for each thing, so code, docs and conversation agree. Terms are in alphabetical order.

| Term | Meaning |
| --- | --- |
| **Address** | An entry's short name, set in the editor's Address field: a case study's link (`/projects/<address>`) or a work item's anchor (`/#<address>`), and the name of its content file and screenshot folder. Lower-case letters, digits and hyphens. |
| **Audit of 2026-12-05** | A review of the whole site and repository. It quotes private details, so it is kept outside this public repository; its IDs (such as UX-1, SLOP-4, SECURITY-2, EGM-CD-9, F-08) only label its findings where the docs and comments cite them. What is left of it is in `docs/BACKLOG.md` (T-32 to T-34, T-37). |
| **Band** | The home page's header and hero as one block in Night's palette, with stars and the moon, in both themes; it holds at the top while the sections scroll up over it (`.band` in `src/app/globals.css`). |
| **Case study** | One project's page at `/projects/<address>`, from `content/projects/<address>.json`, with its screenshots in `public/shots/<address>/`. |
| **Check command** | `npm run qa`, run before every commit (`docs/CONTEXT.md` section 4). |
| **Content** | The site's text and data: JSON in `content/`, read by `src/content/index.ts`. |
| **Cover** | A project's Cover screenshot (the editor's field) on its tint, with its phone screen in the corner where it has one (`src/components/cover.tsx`). |
| **Day and Night** | The two palettes: Day from 6 AM to 6 PM on the visitor's clock, Night otherwise, unless they pin one with the switch (Auto, Day, Night; `src/components/theme.ts`). |
| **Editor** | Keystatic at `/keystatic`: it edits the content and screenshots, and on the live site each save is a commit to `main` (`docs/CONTEXT.md` section 9). |
| **Full check** | `npm run qa:full`: the check command plus the Playwright checks. |
| **Host** | Vercel, which deploys `main` to https://www.cjose.dev (`cjose.dev` redirects there) after CI passes (`docs/CONTEXT.md` section 3). |
| **Owner** | Christian Jose, whose site and repository these are: the owner makes each decision and merges each pull request (`docs/workflow/WORKFLOW.md` section 6). |
| **Tint** | A cover's backdrop, one of five `--tint-<name>` colours in `src/app/globals.css`, which each project picks as its Cover colour in the editor. |
| **Workflow kit** | Hoshiflow, the owner's shared way of working, copied into `docs/workflow/` and never edited here. |