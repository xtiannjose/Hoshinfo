# Hoshinfo

Christian Jose's portfolio, live at https://www.cjose.dev: the Hoshi projects ([Hoshikopi](https://github.com/xtiannjose/Hoshikopi), [Hoshimono](https://github.com/xtiannjose/Hoshimono), [Hoshiask](https://github.com/xtiannjose/Hoshiask)) with screenshots and short case studies, plus a look at work built at iOne Resources (no links to the code, which is private).

Next.js with Cache Components, TypeScript, Tailwind CSS, Roboto Flex and Phosphor icons, with [Keystatic](https://keystatic.com) as the editor; the versions and the reasons are in `docs/CONTEXT.md` section 2. Every page is prerendered; there is no database: content is JSON in `content/`.

**How we work:** `docs/workflow/WORKFLOW.md`, from Hoshiflow, the owner's workflow kit, with this project's own part in `docs/CONTEXT.md`.

## Run it

Needs Node 26 (`engines` in `package.json`): an older Node only prints an `EBADENGINE` warning, so check `node -v` first.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run test:e2e   # Playwright checks against that build; first time: npx playwright install chromium webkit
npm run test:unit  # unit tests in src/ (*.test.ts), on Node's own runner
npm run check:content  # the files in content/ against the editor's rules, the screenshot sizes and unique addresses
npm run qa         # the check command, before every commit (docs/CONTEXT.md section 4)
git config core.hooksPath .githooks   # once per clone: Gitleaks scans for secrets before every push (ADR-0003)
```

The pre-push hook needs Gitleaks on the computer (`winget install gitleaks`, or `brew install gitleaks`), and stops the push when it is missing.

CI (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`: what it runs is in `docs/CONTEXT.md` section 6, and what the browser checks cover in section 9 and in the test names in `e2e/site.spec.ts`.

## Where things are

| What | Where |
| --- | --- |
| Name, role, location, links, email, the hero's headline, the line under Selected work | `content/site.json` |
| Editor fields a browser check holds to a shape | The footer's large name is sized for today's Your name: a different one needs new sizes in `src/components/site-footer.tsx` first. The Headline and its ending fit in three lines from 1280 px (`docs/specs/editorial-redesign.md`). The Site address stays https://www.cjose.dev (T-18). The other fields can change without a code change |
| Experience, Toolbox | `content/experience.json`, `content/toolbox.json` |
| Projects and case studies | `content/projects/<address>.json` |
| The pages the browser checks and the sitemap list | the home page, every file in `content/projects/` and the accessibility statement, read by `e2e/site.spec.ts` and `src/app/sitemap.ts`: a new case study needs no other edit |
| The accessibility statement | `src/app/(site)/accessibility/page.tsx`, its numbers in `docs/facts/accessibility.md`: change it with the checks it describes |
| A Decisions item's link to its decision record | its "Decision record" in the editor, an address in the project's own repository at a full commit (`check:content` refuses any other) |
| iOne work | `content/work/<address>.json` |
| Screenshots | `public/shots/<address>/` |
| Editor fields | `keystatic.config.ts` |
| How pages read the content | `src/content/index.ts` |
| Where the numbers come from (test counts, versions, decisions) | `docs/facts/` |
| Colours, the type scale and spacing, the Night band of the header and hero, and motion | `src/app/globals.css` |
| A cover's backdrop colour | its project's `tint` ("Cover colour" in the editor), one of the five `--tint-<name>` in `src/app/globals.css` |
| The moon in the hero (NASA's Scientific Visualization Studio, public domain) | `src/app/(site)/moon.webp` |

## Editing

Open `/keystatic` to add or change projects, company work, experience, the toolbox and site details, screenshots included.

- **On your computer:** `npm run dev`, then http://127.0.0.1:3000/keystatic. Saving writes the files in `content/` and `public/shots/`; commit and push them like any change.
- **On the live site:** https://www.cjose.dev/keystatic, after the one-time GitHub setup below. You sign in with GitHub, and only accounts with write access to this repository can save. Each save is a commit to `main`, which Vercel deploys once CI passes (Deployment Checks, `docs/CONTEXT.md` section 3).

Once you are signed in to the editor, pencil buttons appear on the site itself (beside the hero, each section label, each project and the case studies) and open that content's form; visitors never see them, and in `npm run dev` they always show.

### One-time GitHub setup for the live editor

1. Create `.env.local` with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`, run `npm run dev` and open http://127.0.0.1:3000/keystatic, then **Log in with GitHub**, which leads to Keystatic's setup page.
2. Under **Deployed App URL** enter `https://www.cjose.dev` (this registers the live site's sign-in callback; www, because `cjose.dev` redirects there and Keystatic builds the callback from the address you sign in at), leave the organization blank, and click **Create GitHub App**. On GitHub, confirm the app name and create it. Keystatic writes `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` to `.env`, which git ignores. Keep the two secrets out of the repository and out of chats.
3. Back on this computer, Keystatic shows "You've installed Keystatic!": click **Install GitHub App** and install it on the Hoshinfo repository only.
4. Add the four variables to the Vercel project (Settings, Environment Variables, Production) and redeploy.
5. Remove `NEXT_PUBLIC_KEYSTATIC_STORAGE` from `.env.local` to edit local files again.
6. Delete `.env`: once the four variables are in Vercel, nothing on this computer needs them, and no `.env` with values stays here (`docs/CONTEXT.md` section 9).

If the Deployed App URL was left blank or set to `https://cjose.dev`, the app lacks the www callback, which Keystatic asks GitHub for when you sign in at www. To add it (an owner step):
1. On GitHub, open Settings, Developer settings, GitHub Apps, and click **Edit** beside the app.
2. Under "Identifying and authorizing users", look at the **Redirect URI** list. If `https://www.cjose.dev/api/keystatic/github/oauth/callback` is missing, click **Add redirect URI**, paste it, keep the URIs already there, leave **Allow wildcard matching** off, and save at the bottom of the page.
3. Open https://www.cjose.dev/keystatic and click **Log in with GitHub**. It worked when GitHub's consent page or the editor appears; GitHub skips the consent page once you have authorized the app.

Until the variables are on Vercel, the live editor's API answers 404 and the rest of the site is unaffected.

## Screenshots

The screenshots are taken with Playwright from the live Hoshikopi site, Hoshimono's cover, delivery and help screens from the live Hoshimono site, and the rest from local runs of Hoshimono and Hoshiask, all on fictional demo data. In the galleries, a page that shows stand-in panels where its photos will go is not shown; Hoshimono's cover and its cart's small item icons still show its placeholder, as no product has a photo yet. Each project's sheet in `docs/facts/` says which pages were taken and when. Their sizes, and what a shot may show, are content rules: `docs/CONTEXT.md` section 8. The site reads each file's pixel size itself.

## Deploy

Vercel, imported from GitHub. The site needs no environment variables; the live editor needs the four from the GitHub setup above. Deployment Checks, which hold each production deploy until CI passes, and the rollback are in `docs/CONTEXT.md` section 3.
