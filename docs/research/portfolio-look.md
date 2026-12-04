# Portfolio look: what to learn from sites with the same vibe

2026-12-04. Question: which well-regarded portfolios share cjose.dev's editorial, developer-designer vibe, what do high-trust sources say about improving its look, and which ideas are worth adopting first?

Method: I read the brief (`docs/specs/editorial-redesign.md`), `src/app/globals.css`, `src/app/(site)/page.tsx`, the case-study page and the header, footer and cover components. I then opened the live site in a headless browser at 375, 768 and 1280 px in Day and Night, and measured a few things on the page. I screened about 40 portfolio sites (top, middle and bottom of each page at 1280 px) and opened the guidance pages listed under Sources. Nothing in the repository was changed.

## The site today

- **Strength, hero band (home, all widths).** The thin-then-black-wide headline, the star field and the dimmed moon read as designed, not templated. In Day the navy band against the latte page gives the home page a strong top. One typeface does display and text through its weight and width axes.
- **Strength, grid and covers (home, 1280 px).** Labels on the left, content on the right, large tinted covers with a phone over the corner, and short captions. Caps labels are letterspaced 0.06 to 0.08 em, inside Butterick's 5 to 12% range. The clock and the experience periods use tabular figures, as Material advises for clocks.
- **Weak, empty left column (home, 1280 px).** Under "Selected work" the left column stays empty for about 3,900 px of covers (the section runs from about y 870 to 4,800). Experience and Toolbox have the same gap, smaller.
- **Weak, phone widths (home, 375 px).** Each cover shrinks the desktop screen to about 280 px wide and the phone inset to about 55 px, so nothing in them is legible. The header is 335 px tall, and the first project starts at 888 px, below the first 812 px screen. The Toolbox is one column about 1,250 px long. The labels wrap, leaving "Live" alone on a second row.
- **Weak, what the covers show (home, all widths).** The Hoshikopi cover's biggest area is an empty photo placeholder ("Concept image: the window bar at dusk"), Hoshimono's shows rows of placeholder product tiles, and the iOne Helpdesk cover is a sign-in form with a blank lower half. Only the iOne website and Hoshiask covers show filled-in screens.
- **Weak, Night theme (home, all widths).** The band and the sections below share the same navy (`#141b2e`), so only a hairline sets the band apart; in Day the split is strong. The cover tints sit at 1.24 to 1.32:1 against the page, light screenshots (Hoshimono, Helpdesk) glare on them, and dark ones (Hoshikopi at night) sink into them.
- **Weak, small defects (home and case study).** The round Back to top button covers the Hoshikopi "Live" label at 1280 px and a line of Experience text at 375 px. The footer name spans 81% of its container at 768 to 1440 px (87% at 375 px), while its code comment intends about 97%.
- **Weak, case study (`/projects/hoshikopi`, 1280 and 375 px).** It still speaks the older visual language: pill buttons, a dot-separated tool list, framed screenshots on the page colour, and no label-left grid, so the jump from the home page is visible. It has no role, problem or outcome section. "On a phone" fills less than half the row at 1280 px, and the "Next project" card touches the footer rule.

## Sites with the same vibe

Where I found each site is in brackets. "Known" means I knew it before this research and did not find it in a gallery. All were online on 2026-12-04. None of these ideas needs another site's artwork or text.

| Site | Why it is close | What it does well | What cjose.dev could adopt |
| --- | --- | --- | --- |
| [amlan.me](https://amlan.me) (named in the brief) | The model for the redesign: name left, header in link columns with city and local time, label-left "Featured Projects 2016 - Present", inverted year and tag labels above each cover, name set very large in the footer. | Its case study ([Aspire invoices](https://amlan.me/projects/invoice-management-aspire-singapore)) keeps the label-left grid: tags and date in the left column, a role line under the title ("Sr. Product Designer • Aspire, SG (Series C)"), team size and the result in the intro, then phases, "Outcomes & Impact" and "Reflections". | Bring the case study into the same grid as the home page, with the project's kind and year in the left column and a one-line role statement under the title. |
| [nickclement.com](https://nickclement.com) (SiteInspire, Portfolio) | Independent product designer. Light page, theme toggle in the nav, large covers in a right column. | Each project's title, one-line hook, description and tags sit in a 400 px left column that is `position: sticky` (top 40 px) beside its cover, so the left column is never empty. Its [case study](https://nickclement.com/work/cleo) runs Overview, Challenge, Approach, Outcome, Team / Credits, then "Navigate" to the next project. | Make the left column work while covers scroll: at least a sticky section label, at most the project's title and labels sticky beside its cover. End each case study with the next project as a link. |
| [kevinhipke.com](https://kevinhipke.com) (Minimal Gallery, Portfolio) | One family of large grotesque type, a "LOCAL / time" line in the header, the name set very large at the top and again in the footer. | Numbered work cards (01, 02 ...) with client and discipline pills, and a running label ("INDEX / 01 / SELECTED WORK"). The footer name runs edge to edge under a large contact sentence. | Set the footer name truly edge to edge (it is 81% today). Numbering the five covers is an optional editorial touch. |
| [dennissnellenberg.com](https://dennissnellenberg.com) (Awwwards, Site of the Day, Apr 4 2022) | "Freelance Designer & Developer"; the name set huge; a footer with his local time. | The footer's bottom row puts tiny caps captions ("VERSION", "LOCAL TIME", "SOCIALS") over each group, so a row of small text reads as organised. Its motion depends on GSAP and Locomotive Scroll, which this site should not copy. | Small caps captions over the header and footer columns, and the Manila time repeated in the footer where the page ends. |
| [brittanychiang.com](https://brittanychiang.com) (known) | A developer's portfolio on navy, with a label-left layout and experience periods in their own narrow column, as on cjose.dev. | The whole left half (name, role, one-line intro, section nav, social icons) is one sticky `<header>`; the active section's line in the nav grows longer. | Sticky labels from 1280 px. A scroll-spy is not needed once the label itself sticks. |
| [olivierlarose.com](https://olivierlarose.com) (known) | "Independent design engineer", editorial details ("Edition 026", "Folio©2026"). | The opening section is `position: sticky` and the work slides over it with no scripted animation; the work is also an index table (Project, Category, Client, Year). | Possibly let the Night band stay while the work slides over it (CSS only). That is motion of a kind, so it is low on the list. |
| [rafa.design](https://rafa.design) (known) | A design engineer who ships his own apps, as cjose.dev does with the Hoshi projects. | Each project is a full-width band whose colour comes from the product itself (a tan, coffee-coloured band for a coffee app). | Take each cover's tint from its own product (Hoshikopi's kopi brown, Hoshimono's leaf green, Hoshiask's blue) instead of the next tint by position. |
| [daneden.me](https://daneden.me) (known) | A designer who builds apps; editorial serif text; lists with right-aligned years. | His app is shown as a phone on a soft, tinted, rounded card with its name, one line and "Learn more", which stays legible at any width. | On phones, make the phone screenshot the cover's main image instead of a tiny inset. |
| [vanschneider.com](https://vanschneider.com) (known) | Editorial portfolio with a header of link columns, like cjose.dev's. | Each header column has a small caps caption ("REPERTOIRE", "CRÉATIVITÉ", "NARRATIVE"); below each project, the title sits left and the description right. | Captions over the header's columns (for example "Sections", "Elsewhere", "Manila"). |
| [astapable.com](https://astapable.com) (Minimal Gallery, Portfolio) | Product designer, light page, large project covers, a live clock in the footer. | Tags and the project name share one row under each cover, so nothing wraps above the image; the footer ends with a clock and a "v.2.1 Updated" line. | At phone widths, move the labels under the cover in one row, so the title sits directly on its image. |

Screened and set aside: rauno.me, emilkowal.ski, jakub.kr, frankchimero.com and lochieaxon.com (text-only, no covers); kyh.io and paulstamatiou.com (blog or list layouts); samthies.com, danielvignal.com, gilhuybrecht.com, taradash.me and fonsmans.com (photography, art-direction or one-screen sites); gianlucaboccia.me (an analytics consent prompt); mareksevcik.com (a contact form); mathiasadolfsson.dev, temrysh.com and joffreyspitzer.com (WebGL or preloaders); bryntaylor.co.uk (sells templates). I captured brianlovin.com, paco.me, jasonbradley.co, felixpeault.com, zacharyallott.com, philipphafner.com, fayemi.design, carterogunsola.com, kalokyeung.com, robin-noguier.com and henryheffernan.com but did not review them in detail. marcyen.com (the brief's footer reference) scrolls by script; my capture showed only its work strip, and the fetched text gave its footer content but not the layout.

## Guidance

### Typography

- Keep reading text between 45 and 90 characters a line ([Butterick, line length](https://practicaltypography.com/line-length.html)). The site's text max widths (38 em, 42 em, 62 ch) already land there; keep a max width on any new text.
- Body line spacing 120 to 145% ([Butterick, line spacing](https://practicaltypography.com/line-spacing.html)); Material suggests about 1.5 for body and 1.2 for display ([M3, applying type](https://m3.material.io/styles/typography/applying-type)). The site's 1.55 to 1.63 is on the loose side but fine.
- Web body text 15 to 25 px ([Butterick, point size](https://practicaltypography.com/point-size.html)). The site's 12.5 to 13 px lines (Toolbox "used in", chips, the moon credit) are below that, so keep them to labels.
- Caps only for short labels, letterspaced 5 to 12% ([all caps](https://practicaltypography.com/all-caps.html), [letterspacing](https://practicaltypography.com/letterspacing.html)). The site does this.
- Three heading levels at most, smallest visible size steps, and space before bold ([Butterick, headings](https://practicaltypography.com/headings.html)). NN/g suggests no more than three sizes, and at most two large elements, in a simple design ([visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)). Material defines a type scale as "a selection of type styles used across a product to ensure consistency" ([M3, type scale](https://m3.material.io/styles/typography/type-scale-tokens)). The site uses about 15 sizes (12, 12.5, 13, 14, 15, 16, 18, 19, 20, 22, 24, 36 and 48 px, two clamps and two container sizes).
- Thin weights only at large sizes ([Apple HIG, typography](https://developer.apple.com/design/human-interface-guidelines/typography); [M3, editorial treatments](https://m3.material.io/styles/typography/editorial-treatments)). The hero's weight 250 at 42 px and up is fine.
- "When switching between dark and light mode, the same text may appear heavier ... Consider using a negative grade" ([M3, editorial treatments](https://m3.material.io/styles/typography/editorial-treatments)). Grade changes stroke weight "without affecting the type's overall width ... no changes to line breaks" ([Google Fonts, grade](https://fonts.google.com/knowledge/glossary/grade_axis)). Roboto Flex's GRAD runs from -200 to 150 (`node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`, "Roboto Flex").
- Match optical size to type size ([M3, editorial treatments](https://m3.material.io/styles/typography/editorial-treatments); [Google Fonts, optical size](https://fonts.google.com/knowledge/glossary/optical_size_axis)). Roboto Flex has opsz 8 to 144, but `src/app/layout.tsx` leaves it out because the file grew to 192 KB and cost the Lighthouse budget. Leave it out unless the budget has room.
- `text-wrap: balance` suits headings of up to six lines in Chromium; `pretty` gives better body line breaks at some cost to speed ([MDN, text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap)).

### Layout and rhythm

- "Similar elements should have the same spacing and sizing in a layout to show they're related", and desktop can be more generous than mobile ([M3, spacing](https://m3.material.io/foundations/layout/understanding-layout/spacing)). The home page sets each gap with its own clamp (sections 56 to 96 px, groups 64 to 104 px, entries 56 to 88 px). Three named spacing tokens would hold the rhythm on the case study too.
- Hierarchy comes from scale, contrast and grouping, with whitespace grouping related items ([NN/g, visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)).
- `position: sticky` needs a `top` value and sticks only within its containing block, to the nearest ancestor with an overflow setting ([MDN, position](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position)). The home `Section` is a flex row with no overflow on its ancestors, so a sticky label column works there. The hero's `overflow-hidden` does not affect it.

### Colour and themes

- Light mode reads better for most people, more so for small text and even at night. Dark mode should be offered, not forced on a general audience ([NN/g, dark mode](https://www.nngroup.com/articles/dark-mode/)). The Auto, Day and Night switch meets this; the clock-driven Night is a brand choice, so the switch matters.
- Dark palettes are not inversions. Dimmer backgrounds recede and brighter ones come forward ("base" and "elevated"). Soften white backgrounds in images shown in dark mode. Aim for 7:1 for small custom-coloured text, never under 4.5:1 ([Apple HIG, dark mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)). Apple also advises against an app-only appearance setting; the site's Auto follows the clock, not the system setting. That stays the owner's choice.
- WCAG 2.2 AA: 4.5:1 for text, 3:1 for large text (about 24 px, or 18.5 px bold); text over a background image is measured against that image (F83) ([Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). Measured from `globals.css`: Day ink 13.2:1, Day muted 5.6:1, Day star-ink 4.8:1; Night ink 15.0:1, Night muted 9.3:1. All pass AA; Day muted is below Apple's 7:1 aim for small text.

### Covers and imagery

- People look at images that carry information and ignore filler ([NN/g, photos as web content](https://www.nngroup.com/articles/photos-as-web-content/)). Placeholder boxes inside a screenshot read as filler.
- When an image shrunk for a small screen loses its subject, art-direct it with `<picture>` and `<source media>` ([MDN, responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images)). Next supports this through `getImageProps` (`node_modules/next/dist/docs/app/api-reference/components/image.md`, "Art direction", line 1346).
- Never lazy-load the LCP image; give `fetchpriority="high"` to one or two images at most ([web.dev, optimize LCP](https://web.dev/articles/optimize-lcp)). The moon already does; covers below the fold should stay lazy.
- Variable fonts are larger than single styles, so each added axis costs bytes ([web.dev, font best practices](https://web.dev/articles/font-best-practices)).

### Motion

- Most UI animation belongs between 100 and 500 ms; use ease-out for things entering, and make exits a little shorter ([NN/g, animation duration](https://www.nngroup.com/articles/animation-duration/)). The site's 180 to 500 ms with one ease-out curve fits.
- Material's decelerate curve for entering elements is `cubic-bezier(0.05, 0.7, 0.1, 1)`, with 250 to 400 ms for medium moves. Material now marks this easing system as no longer maintained, in favour of springs ([M3, easing and duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)).
- Add motion only for a reason, avoid it on frequent interactions, and let people cancel it ([Apple HIG, motion](https://developer.apple.com/design/human-interface-guidelines/motion)).
- Parallax is non-essential motion and should be possible to turn off; `prefers-reduced-motion` is a sufficient technique (C39) ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), Level AAA). Scroll-linked CSS (`animation-timeline: view()`) is Baseline 2026, newly available ([MDN, animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)).
- React's `<ViewTransition>` works in the App Router with no configuration. Matching `name`s morph an element from one page to the next (`node_modules/next/dist/docs/app/guides/view-transitions.md`, "Step 1"). The morph plays when the destination is prefetched, and the guide's reduced-motion rule (same file, "Respecting reduced motion") matches the one already in `globals.css`. The installed React 19.3.1 exports it.

### Case studies

- Show 3 to 5 case studies. Each should cover the problem, your role and who you worked with, how you reached the solution, how it solved the problem, what you did not pursue, the effect on users and the business, and what you learned. Keep it scannable ([NN/g, UX design portfolios](https://www.nngroup.com/articles/ux-design-portfolios/)).
- amlan.me and nickclement.com both follow this pattern: a role line, the team, a result, "Outcomes & Impact" or "Outcome", then "Reflections" or "Team / Credits" and the next project. cjose.dev's case study covers what the product does and how it is built, with an architecture diagram, but not the role, the problem or the outcome.

### Navigation and footer

- Hiding global navigation behind a menu hurts on both mobile and desktop ([NN/g, navigation on mobile](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/)). The site's always-visible header is right; on phones, make it shorter rather than hiding it.
- Footers carry contact and utility links, look the same on every page, and are never collapsed ([NN/g, footers](https://www.nngroup.com/articles/footers/)).
- Use Back to top on pages longer than four screens, show it after a few screens, keep it small at the lower right, and label it "Back to Top" ([NN/g, back to top](https://www.nngroup.com/articles/back-to-top/)). The home page is 6,771 px at 375 px, so it qualifies.
- A focused control must not be entirely hidden by author content; CSS `scroll-padding` is a sufficient technique (C43) ([Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)). Pointer targets need at least 24 by 24 px, or spacing that gives the same room ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).

## Candidates, ranked

Ranked by visible improvement for the effort. None adds a package. Ideas marked "owner's call" change something the brief settled.

| # | Idea | Where on the site | Seen at | Effort | New package? | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | From 1280 px, make each section's label and intro line sticky, so the left column stays useful while its content scrolls. | `Section` in `src/app/(site)/page.tsx` | brittanychiang.com, nickclement.com; MDN position | S | no | none |
| 2 | Below about 640 px, make the phone screenshot the cover's main image (with `<picture>`, so only one file loads) instead of a 280 px desktop screen. | `Cover` in `src/app/(site)/page.tsx`, `src/components/shot.tsx` | daneden.me; MDN responsive images; Next `image.md` line 1346 | M | no | Lighthouse, low: covers are below the fold and stay lazy; keep the 16:10 box so nothing shifts |
| 3 | Set the Night band apart: a deeper navy for the band than for the sections, as Day already shows. | `globals.css`, `.band` and the Night tokens | Apple HIG dark mode (base and elevated); the brief's own band criterion | S | no | accessibility: re-run axe and re-measure the headline over the moon |
| 4 | In Night, dim light screenshots a little and give dark ones a 1 px light edge, so they neither glare nor sink into the navy tints. | `Cover` and `PhoneInset`, `globals.css` | Apple HIG dark mode ("soften the color of white backgrounds") | S | no | none |
| 5 | Add `scroll-padding-bottom` for the Back to top button and keep it clear of right-aligned labels and links. | `globals.css` (`html`), `src/components/back-to-top.tsx` | WCAG 2.4.11 and C43; NN/g back to top | S | no | none; it lowers an accessibility risk |
| 6 | Set the footer name edge to edge, about 97% of the container as its comment intends (81% today). | `src/components/site-footer.tsx` | kevinhipke.com, amlan.me | S | no | none; the sideways-scroll check guards overflow |
| 7 | End the case study with space above the footer and the next project shown as its tinted cover with its name. | `src/app/(site)/projects/[slug]/page.tsx` | nickclement.com/work/cleo ("Navigate") | S | no | none (the image is lazy) |
| 8 | Take each cover's tint from its own product instead of the next tint by position. | `Cover` in `page.tsx`, `globals.css` (or a content field later) | rafa.design | S to M | no | none (the backdrop is decorative) |
| 9 | Morph the cover's desktop screenshot into the case study's first image with React's `<ViewTransition>`. | `Cover` in `page.tsx`, the case study's first figure | Next's view-transitions guide (installed); React 19.3.1 | S to M | no | accessibility: covered by the existing reduced-motion rule; check Safari |
| 10 | Raise Day `--muted` toward 7:1 for the 13 to 15 px lines; keep the hierarchy through size and weight. | `globals.css`, `--muted` | Apple HIG dark mode (7:1 for small text); NN/g dark mode; Butterick point size | S | no | none |
| 11 | Shorten the phone header: the name and the theme switch on one row, the six links in one wrapped row, still with no menu. | `src/components/site-header.tsx` | amlan.me header; NN/g navigation on mobile | S to M | no | accessibility: keep targets 24 px apart (2.5.8) |
| 12 | Choose cover screens full of real UI (for example a drink being built, a ticket view), or crop to a detail, instead of placeholder photos and a blank sign-in. | `public/shots/`, `content/` (the editor) | NN/g photos as content; nickclement.com, amlan.me | M | no | none; screenshots must keep fictional data (content rules) |
| 13 | Rebuild the case study in the home page's language: a left column with kind, year, role, stack and links; text links instead of pill buttons; the home labels; the first image on its tint. | `src/app/(site)/projects/[slug]/page.tsx`, `src/components/link-button.tsx` | amlan.me case study, nickclement.com/work/cleo | L (needs its own brief: the redesign brief leaves case-study layouts to a later brief) | no | Lighthouse: keep the cover preloaded, since it is the LCP |
| 14 | Add "My role", "The problem" and "Outcome and what I learned" to each case study; the owner writes the copy. | `content/projects/*.json`, `keystatic.config.ts`, the case-study page | NN/g UX design portfolios; amlan.me, nickclement.com | M | no | none |
| 15 | Replace about 15 font sizes with about 6 named steps, and the per-element gaps with 3 spacing tokens, shared by every page. | `globals.css` (`@theme`), every component | Material type scale and spacing; NN/g visual hierarchy; Butterick headings | M | no | none |
| 16 | Use a slightly negative grade (GRAD) for text in Night, so light-on-navy text does not look heavier; no reflow. | `src/app/layout.tsx` (`axes`), `globals.css` | Material editorial treatments; Google Fonts grade | S | no | Lighthouse: a larger font file (opsz was dropped for this reason); measure first |
| 17 | Fill the "On a phone" row at 1280 px (three or four phones across, or beside the text). | `src/app/(site)/projects/[slug]/page.tsx` | own finding | S | no | none |
| 18 | Add small caps captions over the header and footer columns, and repeat the Manila time in the footer. | `site-header.tsx`, `site-footer.tsx` | vanschneider.com, dennissnellenberg.com, kevinhipke.com | S | no | accessibility: the small captions must keep 4.5:1 |
| 19 | `text-wrap: pretty` on paragraphs, to avoid one-word last lines. | `globals.css` | MDN text-wrap | S | no | Lighthouse: small, as MDN warns of a speed cost on long text |
| 20 | Owner's call: let the Night band stay while the work slides over it, or reveal covers on scroll with `animation-timeline: view()`. | `globals.css` | olivierlarose.com; MDN animation-timeline; WCAG 2.3.3 | M | no | accessibility: scroll-linked motion, so only under `prefers-reduced-motion: no-preference`; it breaks the current rule that the sections below stay still |

Needs the owner's decision regardless of rank: the hero's role line reads "Software developer" while the brief presents a developer-designer (copy is the owner's), and the Auto setting follows the clock rather than the system's appearance (Apple's guidance favours the system).

## Sources

cjose.dev, looked at live on 2026-12-04:
- https://cjose.dev/
- https://cjose.dev/projects/hoshikopi

Galleries (discovery only):
- https://www.siteinspire.com/websites?categories=portfolio
- https://www.siteinspire.com/websites?categories=portfolio,web-interactive-design
- https://minimal.gallery/
- https://minimal.gallery/tag/portfolio/
- https://www.awwwards.com/websites/portfolio/
- https://www.awwwards.com/websites/portfolio/?page=2
- https://www.awwwards.com/sites/dennis-snellenberg
- https://www.awwwards.com/sites/artem-gavrysh-product-engineer

Exemplar sites:
- https://amlan.me
- https://amlan.me/projects/invoice-management-aspire-singapore
- https://marcyen.com
- https://nickclement.com
- https://nickclement.com/work/cleo
- https://kevinhipke.com
- https://dennissnellenberg.com
- https://brittanychiang.com
- https://olivierlarose.com
- https://rafa.design
- https://daneden.me
- https://vanschneider.com
- https://astapable.com

Guidance:
- https://practicaltypography.com/line-length.html
- https://practicaltypography.com/line-spacing.html
- https://practicaltypography.com/point-size.html
- https://practicaltypography.com/all-caps.html
- https://practicaltypography.com/letterspacing.html
- https://practicaltypography.com/headings.html
- https://practicaltypography.com/space-between-paragraphs.html
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- https://www.nngroup.com/articles/ux-design-portfolios/
- https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- https://www.nngroup.com/articles/photos-as-web-content/
- https://www.nngroup.com/articles/dark-mode/
- https://www.nngroup.com/articles/animation-duration/
- https://www.nngroup.com/articles/back-to-top/
- https://www.nngroup.com/articles/footers/
- https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/
- https://m3.material.io/styles/typography/applying-type
- https://m3.material.io/styles/typography/type-scale-tokens
- https://m3.material.io/styles/typography/editorial-treatments
- https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- https://m3.material.io/foundations/layout/understanding-layout/spacing
- https://developer.apple.com/design/human-interface-guidelines/typography
- https://developer.apple.com/design/human-interface-guidelines/dark-mode
- https://developer.apple.com/design/human-interface-guidelines/motion
- https://web.dev/articles/optimize-lcp
- https://web.dev/articles/font-best-practices
- https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position
- https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API (opened; its compatibility data did not come through, so no Baseline claim is made from it)
- https://fonts.google.com/knowledge/glossary/grade_axis
- https://fonts.google.com/knowledge/glossary/optical_size_axis
- https://fonts.google.com/specimen/Roboto+Flex/about
- https://github.com/googlefonts/roboto-flex (opened; it lists the axis tags only, so the ranges come from Next's installed font data)

Installed sources in this repository:
- `node_modules/next/dist/docs/app/guides/view-transitions.md` ("Step 1", "Respecting reduced motion")
- `node_modules/next/dist/docs/app/api-reference/components/image.md` (line 1346, "Art direction")
- `node_modules/next/dist/compiled/@next/font/dist/google/font-data.json` ("Roboto Flex" axes)
- `node_modules/react/cjs/react.production.js` (line 395, `exports.ViewTransition`)

Could not open, or only in part:
- https://godly.website/websites/portfolio redirects to recent.design; I did not follow it.
- https://minimal.gallery/category/portfolio/ returned 404; I used the tag page instead.
- https://elliottmangham.com did not resolve (DNS).
- https://abhishekjha.me timed out in the browser.
- https://evantolleson.com returned 404.
- https://www.awwwards.com/sites/olivier-larose-folio-2026 (a guessed address) returned 404.
- The Google Fonts knowledge pages returned only their titles to the fetch tool; I read them in a headless browser. The Apple HIG pages timed out once and loaded on the second try.
