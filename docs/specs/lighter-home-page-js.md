# Brief: Lighter JavaScript before the moon paints

| | |
| --- | --- |
| Status | Built |
| Updated | 2026-12-14 |
| Related | T-10, T-12, T-14 and T-39 (`docs/archive/BACKLOG-DONE.md`), `src/components/boop.tsx` (removed by T-12), `src/components/site-header.tsx`, `src/components/editor-only.tsx`, `eslint.config.mjs`, `src/app/globals.css`, `lighthouserc.mjs` |

## 1. Problem

On Lighthouse's simulated slow phone, the home page's largest paint (the moon) lands at about 3.5 s. The moon already loads eagerly with `fetchPriority="high"` and is preloaded first in the `<head>`, so what slows it is the JavaScript downloading at the same time (T-12). The home page loads 213.5 kB of JavaScript (gzipped, 10 files, measured on the production build on 2026-12-04). Of that, 29.9 kB is Motion, and the only thing on the site that uses Motion is `Boop`: the header's star twitches when the pointer reaches the brand link.

## 2. Approaches

Measured on this computer with `@lhci/cli` 0.16.1, five runs of the home page each (median). This computer is busier than CI's runner, so the absolute numbers are worse than CI's; the difference between the rows is what counts.

| | JavaScript (gzipped) | Largest paint (median) |
| --- | --- | --- |
| Today | 213.5 kB, 10 files | 3,549 ms |
| A, prototyped | 188.1 kB, 9 files | 3,315 ms |

| Approach | For | Against |
| --- | --- | --- |
| A: The star's twitch in CSS, Motion removed | No JavaScript for the twitch, on every page: 25 kB less, and the largest paint about 230 ms sooner. A `@keyframes` rule in `globals.css`, beside the hero's `rise`, on the site's one curve, inside the reduced-motion guard (`docs/CONTEXT.md` section 7). `boop.tsx` goes, and the `motion` package with it, since nothing else imports it | A stack change (`docs/workflow/WORKFLOW.md` section 6): Motion leaves `docs/CONTEXT.md` section 2. A later animation that needs Motion (springs, gestures, layout animation) brings it back with its own decision. The twitch plays once per hover, for a mouse only; today a tap also twitches it, but a tap on that link leaves the page anyway |
| B: Keep Motion, use its WAAPI-only build | `useAnimate` from `motion/react-mini` (`node_modules/framer-motion/dist/mini.d.ts`, lines 4 and 6, gone with the package since T-12), with the reduced-motion check done by `matchMedia`, since the mini build has no `useReducedMotion`. Keeps Motion in the stack for later work | `Boop` stays a client component with its own small chunk; the saving is smaller than A's and not measured yet |
| C: Change nothing | No work. The budget held on PRs #40 to #43; it failed on PR #39 only because of a busy runner, and five runs per page now absorb one slow run (T-14) | The home page's headroom stays thin, and the next change that adds a client component may break the budget |

**Pick:** A, because it removes the cost instead of shrinking it, with less code than today, and the twitch looks the same to a mouse user. **The owner's choice:** A (2026-12-04).

## 3. Done when

- The home page loads no Motion code, and its JavaScript is at most 190 kB gzipped. A kB in this brief is 1,024 bytes (a KiB): the sum of every script the home page's prerendered HTML names (`.next/server/app/index.html`), each gzipped at the default level; the inline scripts that carry the page's data are HTML and not counted. T-12's 188.1 kB was measured that way (T-39). Check: those sizes from the production build, in the pull request.
- The star still twitches when a mouse reaches the brand link, and stays still with reduced motion on. Check: looked at in the browser, with reduced motion on and off; since then also `e2e/site.spec.ts` > "the star twitches when a mouse reaches the brand link, and stays still with reduced motion".
- `motion` is gone from `package.json`, and `docs/CONTEXT.md` section 2 no longer lists it. Check: `npm ls motion` finds nothing.
- The Lighthouse budgets hold. Check: CI's Lighthouse job.

## 4. Non-goals

- React, React DOM and Next's own runtime (about 170 kB of the rest): they come with the framework.
- The editor's pencil (`edit-link.tsx`, 6.6 kB) and the client icons of the theme switch and the Back to top button (3.6 kB): small, and a later change if the budget needs them. T-39 made that change: the server draws every icon, as each Phosphor icon carries all six weights (`node_modules/@phosphor-icons/react/dist/csr/Copy.es.js` and `dist/ssr/Copy.es.js`, line 3, both import `dist/defs/Copy.es.js`), and a lint rule (`iconRule` in `eslint.config.mjs`) refuses any Phosphor import in a client component and any but `/ssr` elsewhere.

## Changes

| Date | Change | Why |
| --- | --- | --- |
| 2026-12-04 | Drafted, with A prototyped and measured | The owner asked to do T-12 |
| 2026-12-04 | Approved as A and built on `feature/t12-lighter-js`; the star's check is in `e2e/site.spec.ts` (the header tests) | The owner's choice |
| 2026-12-06 | Related points at T-12 in `docs/archive/BACKLOG-DONE.md`, and `boop.tsx` and Motion's `mini.d.ts` are marked as removed | T-12 is archived, and both files went with it |
| 2026-12-08 | Related names `lighthouserc.mjs` | The Lighthouse config became JavaScript (T-31) |
| 2026-12-08 | The Check lines name their tests as `` `file` > "title" ``, so the spec check finds a renamed or deleted one | T-28 (audit DOCS-7) |
| 2026-12-14 | Done when says what a kB is: 1,024 bytes, gzipped at the default level, summed over the scripts the home page's HTML names. The client components' icons are drawn by the server (`edit-link.tsx` now wraps `editor-only.tsx`), and a lint rule keeps Phosphor's icons out of client components: 188.85 to 183.90 kB. The icons and the nine edit pencils now travel in the page's inline data instead, so the home page's HTML grows by 1.21 kB gzipped (35.78 to 36.99 kB) and a case study's by 1.04 kB: 3.74 kB less to download on the home page in all | T-39: the same bytes counted in kB of 1,000 read as 192 to 193 kB, over the budget. Counted as T-12 counted them, the home page had grown 0.75 kB since T-12 (188.10 kB on its own build), so the budget held; the icons were the headroom the Non-goals named |
