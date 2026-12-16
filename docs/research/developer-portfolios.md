# Developer portfolios: what cjose.dev could still improve

2026-12-05. Question: what do well-regarded portfolios of frontend developers, UI engineers and design engineers do that cjose.dev does not yet do, what do high-trust sources say about those things, and which ideas are worth adopting first? This follows `docs/research/portfolio-look.md` (F-1), whose 20 ideas are built except idea 9 (the cover morph, F-5 in `docs/BACKLOG.md`). None of those 20 is repeated here.

Method: I read `docs/CONTEXT.md`, F-1, the briefs (`docs/specs/editorial-redesign.md`, `docs/specs/case-study-redesign.md`, `docs/specs/type-scale.md`, `docs/specs/lighter-home-page-js.md`), `src/app/globals.css`, the home and case-study pages, the components in `src/components/` and the content in `content/`. I opened the live site in a headless browser at 375, 768 and 1280 px in Day and Night (home, `/projects/hoshikopi` and a made-up address for the 404 page), read each page's `<head>`, measured section heights, and fetched the link-preview images and icons. I screened 26 portfolio sites at 1280 px (top, middle, end and a made-up address for their 404 page), then opened six of their case-study, work or about pages. I read the guidance pages listed under Sources. Nothing in the repository was changed except this file.

## The site today

Only what changed since F-1, or what F-1 did not cover. Night showed nothing new beyond what is listed.

- **Strength, proof in the details (home and case study).** The Experience bullets carry real numbers (3,000+ school sites, device setup cut from 10 to 5 minutes). Hoshikopi's case study names 575 Vitest tests, 335 Playwright tests and 15 decision records (sourced in `docs/facts/hoshikopi.md`). Unknown addresses return a real 404 status, a skip link comes first, and keyboard focus shows a 2 px outline in `--star-ink` with a 3 px offset (`globals.css`). The Hoshikopi cover now shows a filled screen (the Hoshi Latte).
- **Weak, who is behind the work (home, all widths).** Apart from "Software developer, Manila, Philippines" and the one headline, the home page never introduces the person: no portrait, no sentence on how the owner works, no availability. "Built test-first" is in the meta description (`content/site.json`) but nowhere on the page. The brief keeps the hero to the one line with "nothing under it", so any introduction would be a section of its own.
- **Weak, the way to get in touch (every page).** The page's one email link is in the footer; the header's "Contact" jumps there. There is no résumé link. A reader who finishes a case study meets the next project, then the footer, with no line that invites contact.
- **Weak, the case study's proof is buried (`/projects/hoshikopi`).** The first section starts 1.62 screens down at 1280 px and 1.13 at 375 px. "My role", "The problem" and "Outcome" are empty for all three projects, as the owner has yet to write them (F-8). The strongest numbers sit in the fifth "How it is built" item, in 14 px muted text. The decisions do not link to their records, though the project's repository is public. The page is 7,224 px tall at 1280 px and 8,264 px at 375 px, with seven sections and no list of them; on a phone, "How it fits together" alone is 1,596 px and "A closer look" 1,759 px. Since 2026-12-09 the numbers also sit under the tagline (idea 1, `docs/specs/portfolio-ideas.md`); the rest stands.
- **Weak, the 404 page (all widths).** It still speaks the older language: a pill button (`LinkButton`, whose only remaining user it is), rounded cards on the surface colour, a semibold heading where a case-study name is extra bold and wide, and a sentence-case "Case studies" label where every other label is in caps. Rebuilt on 2026-12-09, and `LinkButton` deleted (idea 3, `docs/specs/portfolio-ideas.md`).
- **Weak, the Toolbox on a phone (home, 375 px).** It is 1,406 px tall, one tool per row, against 626 px at 1280 px. F-1 noted its length; none of its ideas changed it. Two groups to a row from 336 px since 2026-12-09 (idea 10, `docs/specs/portfolio-ideas.md`).
- **Weak, finishing details (every page).** The icon is one 64 px PNG; there is no `apple-touch-icon`, and `/favicon.ico` returns 404. The link-preview images (1200 by 630) are text on Night's navy, set in `ImageResponse`'s default typeface rather than Roboto Flex, with no screenshot. Since then `/favicon.ico` answers with the icon (audit QA-12), and the Apple touch icon came on 2026-12-09 (idea 11, `docs/specs/portfolio-ideas.md`).
- **Defect, two addresses (every page; fixed on 2026-12-05 by T-18).** Each page named `https://cjose.dev` as its canonical address and `og:url`, but that address answers with a 308 redirect to `https://www.cjose.dev`, which serves the pages. The address comes from `url` in `content/site.json`, which now names www.
- **Not shown, the site's own craft.** The repository is public, with its decisions, specs, research and browser checks, but the site links only the owner's GitHub profile. The owner took a colophon out of the footer after reviewing PR #32 (`docs/specs/editorial-redesign.md`, Changes, 2026-12-03).

## Sites studied

Where I found each site is in brackets: the Hostinger roundup and the developer-portfolios list on GitHub were used for discovery only; "known" means I knew it before this research. All were online on 2026-12-05. None of these ideas needs another site's artwork or text.

| Site | Why it is close | What it does well | What cjose.dev could adopt |
| --- | --- | --- | --- |
| [brittanychiang.com](https://brittanychiang.com) (Hostinger; developer-portfolios list) | A frontend engineer's portfolio on navy with a label-left layout; F-1 studied its sticky header | The footer is a one-sentence colophon: designed in Figma, coded in VS Code, built with Next.js and Tailwind CSS, deployed with Vercel, set in Inter. "View Full Résumé" opens a PDF, and an [archive](https://brittanychiang.com/archive) lists every project by year, employer, stack and link. Its 404 is the framework's bare default. | A colophon (owner's call: one was removed); a résumé link (owner's call). |
| [cydstumpel.nl](https://cydstumpel.nl) (Hostinger) | A creative developer and teacher: client sites, case studies, large display type | "Available November 2026" sits beside the email in the header and again in the footer, with a "Copy email" button. The 404 reuses the site's own giant heading ("PAGE NOT FOUND") with one button home. [A case study](https://cydstumpel.nl/work/de-visdeurbel/) opens with a short list (live site, design and copy credits) and ends with the previous and next cases, each with year and tags. The site's blog has a deep dive into how its view transitions were set up. | A 404 in the site's own type; a facts list at the top of a case study; an availability line (owner's call). |
| [mxb.dev](https://mxb.dev) (Hostinger) | A front-end developer and studio co-founder | The footer shows four Lighthouse scores and the page's weight (154.2 KiB), plus "Edit this page on Github". The 404 ("Nope") is set in the site's serif with one button home. [The about page](https://mxb.dev/about/) opens with a photo and a short first-person bio. | Performance as a feature, stated as the budgets the site keeps rather than one score (see Guidance). |
| [olaolu.dev](https://olaolu.dev) (Hostinger) | A software engineer for web products with a frontend focus | The home page is a first-person intro: years of experience, what the owner of the site builds and its business effect, one line about life outside work, then "Contact me". "My Résumé" is in the menu and the footer. Its 404 is the framework default. | A short first-person intro (owner's call); a résumé link (owner's call). |
| [adhamdannaway.com](https://www.adhamdannaway.com) (Hostinger; developer-portfolios list) | "Product designer & front end developer": the designer-developer mix cjose.dev's headline claims | The hero splits a portrait into a "designer" half and a "<coder>" half, each with one line, so both roles read at once. [The about page](https://www.adhamdannaway.com/about) has "Part designer", "Part coder", "Random facts" and small personal photos. | Name both halves of the role in an About section (owner's call). |
| [mattfarley.ca](https://www.mattfarley.ca) (Hostinger) | "Designer, Frontend Developer & Mentor" | An illustrated avatar over three role columns (Designer, Frontend Developer, Mentor); a "Say Hello" button in the header. Its project planner is a form, which this site does not have. | A self-portrait, drawn or photographed (owner's call). |
| [chanhdai.com](https://chanhdai.com) (developer-portfolios list) | A design engineer on Next.js 16.5 and React 19.3.1, as cjose.dev is; the site is open source and others reuse it | The footer is a colophon grid: where it is deployed, the source code, licence, typeface, the stack with exact versions, the build ID and date. The header shows local time and how far it is behind the visitor's, as cjose.dev shows Manila's. | A page on how the site is built, with a link to its public repository (owner's call). |
| [arielsalminen.com](https://arielsalminen.com) (known) | A design systems architect working in frontend | A photo captioned "I'm based in Helsinki, Finland" beside a one-sentence intro; "Trusted by" logos and testimonials; a closing "Let's Talk" section with one button; footer links to an Accessibility page and a keyboard Shortcuts page. A retired project shows an archived preview rather than a dead link. | An accessibility statement linked from the footer; a closing call to action (owner's call). |
| [henry.codes](https://henry.codes) (known) | A design engineer with long-form case studies | The home page has three one-sentence blocks, Now, Availability and Contact, linking the email and the résumé. [A case study](https://henry.codes/work/stripe) opens with its discipline ("Design engineering, web development"); the footer carries a version label ("VER. SS25"). | A short availability and contact block (owner's call). |
| [robbowen.digital](https://robbowen.digital) (known) | An independent creative developer | "Hire me" in the header is an email link with a subject already filled in; an illustrated self-portrait in the hero; a "Let's work together" section; each open-source tool has its own icon, a short description and a button. | A clear way to start a conversation from every page. |
| [fossheim.io](https://fossheim.io) (known) | A front-end developer, designer and accessibility specialist | "Hire me" in the navigation; "I'm available for" lists four services, each linking to [details](https://fossheim.io/work/); the footer ends "Made by me with Sanity & Eleventy. Deployed on Netlify." | Accessibility stated as a feature; a colophon line (owner's call). |
| [ryanmulligan.dev](https://ryanmulligan.dev) (known) | A front-end builder who shows CodePen demos | A visual strip of demos with switches ("unskew", "disable preview") that let the visitor turn off the skew and the live previews; the about text says when the latest build was deployed; "Report an issue" in the footer; the 404 is set in the site's display type with links home and to the blog. | A 404 with personality and paths onward. |
| [nicchan.me](https://nicchan.me) (known) | An independent front-end developer | The whole site is a playful desktop of windows: a pixel portrait, client logos, a Settings window for themes. One concept carries the personality. Its unknown addresses return status 200 rather than 404. | Keep one concept carrying the personality, as the moon and the star already do; keep the real 404 status. |

Screened and set aside: jhey.dev, rauno.me, emilkowal.ski, alexwidua.com, lynnandtonic.com and cassie.codes (text-only at first view; jhey.dev's footer does show a revision ID and the viewport size); jim-nielsen.com, michellebarker.co.uk and wattenberger.com (writing-led, with little UI work shown); sarasoueidan.com and tobiasahlin.com (a photo with a colophon line, and project tiles, which the sites above already show). jacekjeznach.com now redirects to an unrelated advertising page, and jackjeznach.com did not resolve (DNS), so neither was reviewed. The Hostinger roundup also names Paco Coursey, Lee Robinson and Josh W. Comeau, whose sites I did not open: F-1 set paco.me aside as text-only, and the other two are text-first or a blog.

## Guidance

### What hiring managers look for

- Hiring managers rarely read a portfolio word for word, so it should be scannable. They want the problem, your role, constraints and the timeline; the messy process; "what isn't in the design and why"; and how the project affected users and the business. Quality over quantity ([NN/g, UX design portfolios](https://www.nngroup.com/articles/ux-design-portfolios/), Krause, 2019).
- Show 3 to 5 current projects; credit colleagues; write in plain language, since recruiters and executives outside the field will read it; summarise a few key data points; "Metrics are valuable in portfolios"; describe constraints ([NN/g, portfolios for UX researchers](https://www.nngroup.com/articles/ux-researcher-portfolio/), Kane, 2019).
- Neither article covers a résumé, contact details or an About section, and I found no primary research specific to frontend developers' portfolios. The developer-specific ideas below rest on the sites studied and on the general guidance in this section.

### Introduction and credibility

- On About pages, people "liked to see photos of real employees", want a clear explanation of what the organisation does, and want contact details that are easy to find, with several options; recommendations from trusted peers weigh heavily ([NN/g, About Us information](https://www.nngroup.com/articles/about-us-information-on-websites/), Kaley and Nielsen, 2019). It studied company sites; it applies to a one-person site by analogy.
- Four factors build trust: design quality; upfront disclosure; content that is comprehensive, correct and current; and being "connected to the rest of the web", because people trust outside sources more than a site's own claims ([NN/g, trustworthy design](https://www.nngroup.com/articles/trustworthy-design/), Harley, 2016). For cjose.dev the outside sources are the live sites, the public repositories and their decision records.
- The content rules keep real people's details out of the repository (`docs/CONTEXT.md` section 1), so testimonials that name colleagues would need each person's consent and the owner's decision.

### The case study's technical story

- Lead with the few numbers that prove the work, and keep the rest scannable (the two NN/g portfolio articles above). The decision records in each Hoshi repository list the options considered, which is the "what isn't in the design and why" hiring managers ask for.
- A table of contents gives an overview, direct access to sections, and "increases the discoverability of the content that is low on the page". Near the top of the main body is the safe placement; there it should not be sticky, since a sticky one in the body can be mistaken for global navigation. Its links should be coloured and underlined, not chips, under a clear heading such as "On This Page" ([NN/g, table of contents](https://www.nngroup.com/articles/table-of-contents/), Wang and Brown, 2023).

### Contact and the call to action

- People want contact details easy to find (NN/g About Us, above). Telling visitors up front what they can expect, such as whether the owner is open to work, is the "upfront disclosure" factor (NN/g trustworthy design, above).
- A copy-to-clipboard button can use `navigator.clipboard.writeText`, Baseline since March 2020 and only in secure contexts ([MDN, Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)). It needs client JavaScript, which the lighter-JS brief worked to remove.
- A résumé may run past one page; the reader may stop after the first, so put the most important information there; the usual fault is text "uncomfortably dense" ([Butterick, résumés](https://practicaltypography.com/resumes.html)).

### Craft shown on the site

- Focus Appearance (2.4.13, Level AAA) asks for an indicator at least as large as a 2 CSS px perimeter of the control, with 3:1 contrast between its focused and unfocused pixels ([Understanding 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)). The site's 2 px outline drawn around each control is that size, and F-1 measured Day's `--star-ink` at 4.8:1 on the page, so the focus ring needs no idea here.
- `::selection` takes only `color`, `background-color`, text decoration and `text-shadow`. MDN advises: "Don't override selected text styles for purely aesthetic reasons", and, if you do, keep 4.5:1 ([MDN, ::selection](https://developer.mozilla.org/en-US/docs/Web/CSS/::selection)).
- An accessibility statement shows users "that you care about accessibility and about them". At minimum it states the commitment, the standard applied (such as WCAG 2.2) and contact details for problems; it may add known limitations, the measures taken and the environments tested ([W3C WAI, accessibility statements](https://www.w3.org/WAI/planning/statements/), updated 2021-03-11).
- A performance score varies between runs, mostly from conditions outside Lighthouse, so "think of your site performance as a distribution of scores, rather than a single number" ([Chrome for Developers, Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)). A page that shows the site's performance should quote the budgets it must pass (`lighthouserc.json`: performance 0.85, accessibility 0.95, best practices and SEO 1, layout shift at most 0.1), not one run's score.
- A "last updated" or version line cannot call `new Date()` while a page prerenders (`docs/CONTEXT.md` section 10, Cache Components), so it would need a value fixed at build time.

### The 404 page

- Design a custom 404 page; start with "a simple and slightly apologetic statement"; offer links, and a search field where the site has search ([NN/g, the 404 error message](https://www.nngroup.com/articles/improving-dreaded-404-error-message/), Nielsen, 1998, updated 1999). The article is old, but it is NN/g's own page on the subject. With five projects and no search, links to each are enough.

### Share images, icons and the address

- Next generates link previews with `ImageResponse`: custom fonts are read from a file, but "Only `ttf`, `otf`, and `woff` font formats are supported", the fonts, images and code together must stay under 500 KB, and layouts use flexbox, not grid (`node_modules/next/dist/docs/app/api-reference/functions/image-response.md`, lines 53 to 55). Local images are read with `readFile` and passed to `<img>` (`node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md`, line 424 on, and lines 106 to 158 for a font). `next/font` serves Roboto Flex as WOFF2 only, so the card would need its own TTF.
- Next writes `<link rel="apple-touch-icon">` for an `apple-icon` file or an `apple-icon.tsx` route that returns an image, as `icon.tsx` already does (`node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md`, lines 49 to 56 and 74 to 79). Apple uses that icon when someone adds the page to the Home screen; without one, it looks for `apple-touch-icon` files in the site's root ([Apple, configuring web applications](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html)).
- `theme-color` is not Baseline, and its `media` attribute follows `prefers-color-scheme` ([MDN, theme-color](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/theme-color)), which this site's clock-driven Day and Night does not use. So it is left out of the ideas.
- "Pick one of those URLs as your canonical URL, and use redirects to send traffic from the other URLs to your preferred URL"; and do not name different canonicals through different techniques ([Google Search Central, consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)). Until T-18, cjose.dev named the apex as canonical and redirected the apex away to `www`, the opposite.

## Candidates, ranked

Ranked by visible improvement for the effort. None adds a package. Ideas marked "owner's call" change something a brief or the owner settled, or need the owner's copy, picture or hosting settings.

| # | Idea | Where on the site | Seen at | Effort | New package? | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Done on 2026-12-09 (`docs/specs/portfolio-ideas.md`). The idea was: Put a case study's proof first: a short facts list under the tagline, such as the test counts and the number of decision records, then "Role" once the owner writes it. Only the facts a project has are shown. | Case-study header in `src/app/(site)/projects/[slug]/page.tsx`; `content/projects/*.json`; `keystatic.config.ts` | cydstumpel.nl and henry.codes (facts at the top of a case study); NN/g UX design and researcher portfolios | S to M | no | content rule: each number keeps its source in `docs/facts/`; a year or timeline is a non-goal of both briefs, so adding one is the owner's call |
| 2 | Done on 2026-12-13 (`docs/specs/last-portfolio-ideas.md`). The idea was: An "On this page" list of the case study's sections near the top of the body, not sticky, its links underlined in gold like the page's other text links. | Case-study page, from the existing `Section` ids | NN/g table of contents | S | no | none; from 1280 px the sticky labels already orient the reader, so it could show below 1280 px only (the owner picks) |
| 3 | Done on 2026-12-09 (`docs/specs/portfolio-ideas.md`). The idea was: Rebuild the 404 page in the site's language: the label-left `Section`, the heading in the display step at extra bold and wide like a case-study name, a gold-underlined text link home, each case study as its name with its `Labels`. Then delete `src/components/link-button.tsx`, its last user gone. | `src/components/missing-page.tsx` | cydstumpel.nl, mxb.dev, ryanmulligan.dev; NN/g 404 | S | no | none; the 404 browser checks read its markup |
| 4 | Dropped by the owner on 2026-12-13. The idea was: an About section, label-left like the others, with a portrait (photo or drawing) and three or four first-person sentences: how the owner works (test-first, as the meta description says), what is being built now, one line outside work. | Home page (`src/app/(site)/page.tsx`), new fields in `content/site.json` and `keystatic.config.ts` | adhamdannaway.com, arielsalminen.com, mxb.dev, olaolu.dev, mattfarley.ca, robbowen.digital; NN/g About Us | M | no | the copy and the picture are the owner's; a photo is personal data in a public repository for good; a lazy image below the fold keeps the Lighthouse budget |
| 5 | Dropped by the owner on 2026-12-13. The idea was: Link previews in the site's own look: Roboto Flex, and for a case study its cover screenshot on its tint, so a shared link shows the work. | `src/components/og-card.tsx`, both `opengraph-image.tsx` files | NN/g photos as content (F-1); Next `image-response.md` and `opengraph-image.md` | M | no | `ImageResponse` takes TTF, OTF or WOFF only, so a TTF of Roboto Flex is added (same typeface, ADR-0002); 500 KB for fonts and images together, and Hoshikopi's cover PNG is 1.5 MB, so each card needs a small copy of its screenshot |
| 6 | Dropped by the owner on 2026-12-13. The idea was: a closing line that invites contact, at the end of the home page and of each case study: one sentence and the email link, with an availability line if the owner wants one. | Home page, case-study page, `content/site.json` | arielsalminen.com, robbowen.digital, cydstumpel.nl, henry.codes; NN/g About Us; NN/g trustworthy design | S | no | the owner removed the footer's large contact line after PR #32, and the footer's email is the page's one `mailto:` link (a browser test checks it), so that check changes too |
| 7 | Done on 2026-12-13 (`docs/specs/last-portfolio-ideas.md`). The idea was: An accessibility statement page linked from the footer: WCAG 2.2 AA in Day and Night, how it is checked (axe in both themes, the headline's contrast over the moon measured on screenshots), known limits, and the email for problems. | New page in `src/app/(site)/`; `src/components/site-footer.tsx`; `src/app/sitemap.ts`; `e2e/` | arielsalminen.com, fossheim.io; W3C WAI accessibility statements | S | no | a new page needs its smoke test and sitemap entry; the statement must stay true as the site changes |
| 8 | Done on 2026-12-13 (`docs/specs/last-portfolio-ideas.md`). The idea was: Link each "How it is built" decision to its record in the project's public repository, where the options not taken are written down. | `build` items in `content/projects/*.json`, `keystatic.config.ts`, the case-study page | NN/g UX design portfolios ("what isn't in the design and why"); NN/g trustworthy design | M | no | links should point at a fixed commit, so a renamed record does not break them |
| 9 | Dropped by the owner on 2026-12-13. The idea was: a "How this site is built" page: the typeface, the stack, prerendered with no analytics or cookies, the Lighthouse budgets every change must pass, and a link to this public repository with its decisions and specs. | New page in `src/app/(site)/`, a footer link | brittanychiang.com, chanhdai.com, mxb.dev, fossheim.io; NN/g trustworthy design; Lighthouse performance scoring | S to M | no | the owner removed the footer colophon after PR #32; budgets, not one run's scores; every number sourced in `docs/facts/`; a new page needs its smoke test and sitemap entry |
| 10 | Done on 2026-12-09 (`docs/specs/portfolio-ideas.md`). The idea was: On a phone, set the Toolbox's groups two to a row (a narrower basis and gap below 640 px), so it is not 1,406 px of single rows. | `Toolbox` in `src/app/(site)/page.tsx` | own finding | S | no | the "used in" lines wrap more; look at it at 375 px |
| 11 | Done on 2026-12-09 (`docs/specs/portfolio-ideas.md`). The idea was: An Apple touch icon: the star on the band's navy at 180 px, generated like `icon.tsx`. | New `apple-icon.tsx` beside `src/app/icon.tsx` | brittanychiang.com, cydstumpel.nl, mxb.dev, arielsalminen.com, robbowen.digital (each has one); Apple web clips; Next `app-icons.md` | S | no | none |
| 12 | Dropped by the owner on 2026-12-13. The idea was: a résumé link, as a page or a PDF. | Header's "Elsewhere" column, footer | brittanychiang.com, olaolu.dev, henry.codes; Butterick résumés | S | no | a file in `public/` stays in the public history for good, so no phone number or home address |
| 13 | Done on 2026-12-05 (T-18): `url` in `content/site.json` names `https://www.cjose.dev`. The idea was: owner's call (hosting): serve one address. Either make `cjose.dev` the primary domain in Vercel (an owner step), or set `url` in `content/site.json` to `https://www.cjose.dev`. | Vercel's domain settings, or `content/site.json` | Google Search Central, consolidate duplicate URLs | S | no | Vercel is the owner's; changing `url` changes every canonical address, `og:url` and the sitemap |
| 14 | Done on 2026-12-13 (`docs/specs/last-portfolio-ideas.md`). The idea was: A "Copy email" button beside the footer's email, for visitors without a mail app. | `src/components/site-footer.tsx`, a small client component | cydstumpel.nl; MDN Clipboard.writeText | S | no | Lighthouse: client JavaScript on every page, which the lighter-JS brief cut; the `mailto:` link stays |
| 15 | Done on 2026-12-09 (`docs/specs/portfolio-ideas.md`). The idea was: Selected text in the palette, at 4.5:1 or more. | `src/app/globals.css` | brittanychiang.com, cydstumpel.nl, fossheim.io, robbowen.digital, arielsalminen.com; MDN ::selection | S | no | MDN advises against overriding selection for looks alone; small value |
| 16 | Dropped by the owner on 2026-12-13. The idea was: recommendations from colleagues or clients. | Home page | arielsalminen.com; NN/g About Us | M | no | the content rules keep real people's details out of the repository, so each needs that person's consent |

Needs the owner's decision regardless of rank: ideas 4, 6, 9 and 12 need the owner's own words or picture, 16 needs each person's consent, and 6 and 9 bring back parts the owner removed after PR #32. The two addresses (idea 13) were a defect, not only an idea; T-18 fixed them. On 2026-12-13 the owner built ideas 2, 7, 8 and 14 and dropped 4, 5, 6, 9, 12 and 16, which closes the list (F-9).

## Sources

cjose.dev, looked at live on 2026-12-05:
- https://cjose.dev/ (308 to https://www.cjose.dev/)
- https://www.cjose.dev/projects/hoshikopi
- https://www.cjose.dev/nope-404 (a made-up address, for the 404 page)
- The link-preview images and icon named in the pages' `<head>`, and `/apple-icon`, `/favicon.ico` and `/manifest.webmanifest` (each 404)

Discovery only:
- https://www.hostinger.com/tutorials/web-developer-portfolio/
- https://github.com/emmabostian/developer-portfolios (its README)

The sites, opened on 2026-12-05:
- https://brittanychiang.com and https://brittanychiang.com/archive
- https://cydstumpel.nl and https://cydstumpel.nl/work/de-visdeurbel/
- https://mxb.dev and https://mxb.dev/about/
- https://olaolu.dev and https://olaolu.dev/work
- https://www.adhamdannaway.com and https://www.adhamdannaway.com/about
- https://www.mattfarley.ca
- https://chanhdai.com
- https://arielsalminen.com and https://arielsalminen.com/projects/nord/ (an archived preview)
- https://henry.codes and https://henry.codes/work/stripe
- https://robbowen.digital and https://robbowen.digital/work
- https://fossheim.io and https://fossheim.io/work/
- https://ryanmulligan.dev
- https://nicchan.me
- Set aside: https://www.jhey.dev, https://rauno.me, https://emilkowal.ski, https://alexwidua.com, https://lynnandtonic.com, https://cassie.codes, https://www.jim-nielsen.com, https://michellebarker.co.uk, https://wattenberger.com, https://www.sarasoueidan.com, https://tobiasahlin.com
- For each, a made-up address under the site, for its 404 page

Guidance:
- https://www.nngroup.com/articles/ux-design-portfolios/
- https://www.nngroup.com/articles/ux-researcher-portfolio/
- https://www.nngroup.com/articles/about-us-information-on-websites/
- https://www.nngroup.com/articles/trustworthy-design/
- https://www.nngroup.com/articles/table-of-contents/
- https://www.nngroup.com/articles/improving-dreaded-404-error-message/
- https://www.w3.org/WAI/planning/statements/
- https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
- https://developer.mozilla.org/en-US/docs/Web/CSS/::selection
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/theme-color
- https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
- https://developer.chrome.com/docs/lighthouse/performance/performance-scoring
- https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://practicaltypography.com/resumes.html

Installed sources in this repository:
- `node_modules/next/dist/docs/app/api-reference/functions/image-response.md` (lines 53 to 55)
- `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md` (lines 106 to 158, and line 424 on)
- `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md` (lines 49 to 56 and 74 to 79)

Could not open, or only in part:
- https://jacekjeznach.com redirects to an unrelated advertising page; https://jackjeznach.com did not resolve (DNS).
- https://henry.codes/work/stripe shows a cover and its discipline, with the rest marked as coming soon.
- https://m3.material.io/foundations/interaction/states/overview returned only its title to the fetch tool, so no Material claim on interaction states is made.
- MDN's theme-color page: its compatibility table did not come through; only its "not Baseline" note is used.
- I found no NN/g or other primary research on frontend developers' portfolios specifically; the hiring guidance above is from NN/g's UX design and UX research portfolio articles.
