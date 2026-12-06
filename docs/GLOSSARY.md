# Glossary

One name for each thing, so code, docs and conversation agree. Terms are in alphabetical order.

| Term | Meaning |
| --- | --- |
| **Case study** | One project's page at `/projects/<address>`, from `content/projects/<address>.json`, with its screenshots in `public/shots/<address>/`. |
| **Check command** | `npm run qa`, run before every commit (`docs/CONTEXT.md` section 4). |
| **Content** | The site's text and data: JSON in `content/`, read by `src/content/index.ts`. |
| **Editor** | Keystatic at `/keystatic`: it edits the content and screenshots, and on the live site each save is a commit to `main` (`docs/CONTEXT.md` section 9). |
| **Full check** | `npm run qa:full`: the check command plus the Playwright checks. |
| **Host** | Vercel, which deploys `main` to https://www.cjose.dev (`cjose.dev` redirects there) after CI passes (`docs/CONTEXT.md` section 3). |
| **Workflow kit** | Hoshiflow, the owner's shared way of working, copied into `docs/workflow/` and never edited here. |