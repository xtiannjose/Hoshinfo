# Accessibility statement: fact sheet

Where the numbers on the accessibility statement (`src/app/(site)/accessibility/page.tsx`) come from. Each is a check in `e2e/site.spec.ts`, which CI runs on every pull request and every push to `main`, and which Vercel's Deployment Checks wait on before a production deploy goes live (`docs/CONTEXT.md` section 3).

Checked 2026-12-13.

- **WCAG 2.2, level A and AA:** "accessibility (WCAG 2.2 AA)" runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` on every page in `pages` and on `/projects/does-not-exist`, in Day (10:00) and Night (21:00).
- **Four widths, from 360 to 1440 px:** the "every page" check loads each page at 1440, 768, 390 and 360 px and fails if the page is wider than the window.
- **320 px, with WCAG's text spacing:** "with WCAG's text spacing at 320 px the home page does not scroll sideways, and the headline stays whole".
- **4.5:1 for selected text:** "selected text reaches 4.5:1 in Day and Night", measured on a screenshot of the painted selection.
- **Chromium and WebKit:** the `chromium`, `iphone` and `webkit` projects in `playwright.config.ts`; `iphone` and `webkit` run WebKit. Two checks run in Chromium alone, and the statement says so: "the theme switch's choice still shows in Windows high contrast" skips the others, and "the first Tab is a skip link to the content" presses Tab only in Chromium, as WebKit's Tab passes over links, so there it focuses the link directly. "selected text reaches 4.5:1 in Day and Night" skips the `iphone` project but runs in desktop WebKit.
- **13 December 2026:** the day the statement was written. Change it whenever the statement is checked against the tests again.
