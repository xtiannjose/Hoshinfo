import type { Metadata, ResolvingMetadata } from "next";

import { PageTop } from "@/components/page-top";
import { Section } from "@/components/section";
import { getSite } from "@/content";

// The statement describes the site's own checks, so it lives here, beside the code, and changes in the same pull request
// as they do, not in the editor (docs/specs/last-portfolio-ideas.md, idea 7). Each number on it has its source in
// docs/facts/accessibility.md.
const title = "Accessibility statement";

export async function generateMetadata(_: PageProps<"/accessibility">, parent: ResolvingMetadata): Promise<Metadata> {
  const site = getSite();
  const description = `How ${site.brand} aims for WCAG 2.2 AA in Day and Night, how that is checked, what it misses, and how to report a problem.`;
  // Its own openGraph replaces the layout's whole, the home page's card from src/app/(site)/opengraph-image.tsx
  // included, so the card is carried over from the parent (the owner's pick; "An inherited image disappears" in
  // node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md).
  const { images } = (await parent).openGraph ?? {};
  return {
    title: "Accessibility",
    description,
    // Its own address: without it the page would inherit the layout's "/" (audit EGM-IR-3). It names the site again,
    // as the layout's openGraph is gone (audit DEV-9).
    alternates: { canonical: "/accessibility" },
    openGraph: { type: "website", siteName: site.brand, title, description, url: "/accessibility", images },
  };
}

/** What a visitor can expect, how the site checks it, where it falls short, and where to say so. */
export default function AccessibilityPage() {
  return (
    <>
      <PageTop />
      {/* No bottom padding of its own: the last Section's leaves the room every page has above the footer. */}
      <div className="page-column pt-20 md:pt-28">
        <header className="rise flex flex-col gap-4">
          <h1 className="max-w-[14em] text-display font-extrabold text-balance wdth-125">{title}</h1>
          <p className="max-w-[52ch] text-lead">
            This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA, in Day and in Night.
          </p>
          <p className="text-small text-muted">Last reviewed on 13 December 2026.</p>
        </header>
        <div className="mt-group">
          <Section id="checks" label="How it is checked">
            <div className="flex max-w-[62ch] flex-col gap-4 text-body">
              <p>
                Every change runs these checks before it can go live, in Chromium and WebKit, the engines of Chrome and
                Safari, unless a line names one:
              </p>
              <ul className="flex list-disc flex-col gap-2 pl-5">
                <li>
                  Every page, and the page for an address that does not exist, is scanned with axe for WCAG&apos;s level A
                  and AA rules up to 2.2, in Day and in Night.
                </li>
                <li>
                  Every page loads at four widths, from 360 to 1440 px, without scrolling sideways. At 320 px, with the
                  wider text spacing WCAG describes, the home page still does not.
                </li>
                <li>
                  The first Tab reaches a link that jumps to the content (in Chromium, as Safari&apos;s Tab passes over links
                  by default).
                </li>
                <li>A link that opens a new tab says so to a screen reader.</li>
                <li>Selected text reaches a contrast of 4.5:1 in both themes, measured on the page as drawn.</li>
                <li>Movement stops when your device asks for reduced motion.</li>
                <li>The theme switch still shows its choice in Windows high contrast (in Chromium).</li>
              </ul>
            </div>
          </Section>
          <Section id="limits" label="Known limits">
            <ul className="flex max-w-[62ch] list-disc flex-col gap-2 pl-5 text-body">
              <li>
                Automated checks find only some problems, and the site has not had a full manual audit, so it does not
                claim to conform.
              </li>
              <li>
                The screenshots are pictures of other sites: their text cannot be selected or enlarged on its own. Each has
                a text alternative that says what it shows.
              </li>
              <li>On an iPhone or iPad, Safari draws selected text in its own colours.</li>
              <li>The live sites and the code the case studies link to are separate sites, outside this statement.</li>
            </ul>
          </Section>
          <Section id="report" label="Report a problem">
            <p className="max-w-[62ch] text-body">
              If something here is hard to use, write to{" "}
              <a href="#contact" className="gold-underline font-semibold">
                the email address at the end of this page
              </a>
              , with the page and what got in the way.
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}
