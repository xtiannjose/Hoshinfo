import { ArrowRightIcon, ArrowUpRightIcon, CopyIcon, StarIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { ManilaTime, Year } from "@/components/clock";
import { CopyEmail } from "@/components/copy-email";
import { NewTabNote, newTab } from "@/components/new-tab";
import { getSite } from "@/content";

// In sentence case, as all the text is but the two wordmarks (audit UX-14).
const small = "py-0.5 text-small font-medium transition-colors hover:text-star-ink";
// The small captions over the columns, as in the header (F-6), in sentence case: caps with wide tracking read
// as a template (unslop audit, 2026-12-14).
const caption = "pb-1 text-label font-semibold text-muted";

/**
 * The name set as wide as the page (decoration, hidden from screen readers), then the site's links on the
 * left and, on the right, the page's one email link, the copyright and the moon's credit. id="contact": the
 * header's Email leads here.
 */
export function SiteFooter() {
  const site = getSite();
  return (
    <footer id="contact">
      <div className="page-column">
        {/* Sized to the container (cqi): one line 96% of its width, measured at 375 to 1920 px with the margin
            left for other browsers' type (F-3), until it reaches 4rem (64 px, from a container of about 700 px), then
            centred at that size, so on a monitor it no longer outweighs the page (the owner, 2026-12-14). A
            different name needs a new cqi. The rule above it stops at the column, as every other rule does (audit
            UX-6). */}
        <div className="@container border-t border-line">
          <p
            aria-hidden
            // A wordmark sized to its container, outside the type scale (docs/specs/type-scale.md, non-goals).
            // eslint-disable-next-line no-restricted-syntax
            className="pt-group pb-row text-center text-[min(9.2cqi,4rem)] leading-[0.95] font-[1000] tracking-[0.01em] uppercase wdth-151"
          >
            <StarIcon weight="fill" className="mr-[0.3em] inline size-[0.78em] align-[-0.04em] text-star" />
            {site.name}
          </p>
        </div>
        {/* pb-24: at the page's end the Back to top button (44 px, 16 to 24 px from the corner) clears the text. */}
        <div className="@container flex flex-wrap items-start justify-between gap-x-12 gap-y-row border-t border-line pt-7 pb-24">
          <nav aria-label="Footer" className="flex flex-[1_1_200px] flex-col items-start gap-2">
            <p className={caption}>Sections</p>
            {[
              ["Work", "/#work"],
              ["Experience", "/#experience"],
              ["Toolbox", "/#toolbox"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className={small}>
                {label} <ArrowRightIcon className="inline size-3" aria-hidden />
              </Link>
            ))}
            <p className={`mt-4 ${caption}`}>Elsewhere</p>
            <a href={site.github} {...newTab} className={small}>
              GitHub <ArrowUpRightIcon className="inline size-3" aria-hidden />
              <NewTabNote />
            </a>
            <a href={site.linkedin} {...newTab} className={small}>
              LinkedIn <ArrowUpRightIcon className="inline size-3" aria-hidden />
              <NewTabNote />
            </a>
          </nav>
          {/* Right-aligned beside the links; under them it keeps their left edge rather than zig-zag (audit UX-16). The
              row wraps below 508 px (the links' 200 px, the 48 px gap and this column's 260 px), so the alignment
              follows the row's width, not a breakpoint: on a phone on its side the two still share a row. */}
          <div className="flex flex-[1_1_260px] flex-col items-start gap-2 text-left @min-[508px]:items-end @min-[508px]:text-right">
            {/* Manila's time again where the page ends, and the only time a phone shows (the header drops it). */}
            <p className={caption}>Local time</p>
            <p className="text-body text-muted">{site.location}</p>
            <ManilaTime className="mb-4 text-body" />
            <p className={caption}>Contact</p>
            <a
              href={`mailto:${site.email}`}
              className="text-lead font-medium gold-underline break-all"
            >
              {site.email}
            </a>
            <CopyEmail email={site.email} icon={<CopyIcon className="size-4" aria-hidden />} className="-mt-1 mb-2" />
            <p className="text-body">
              © <Year /> {site.name}
            </p>
            {/* docs/specs/last-portfolio-ideas.md, idea 7. */}
            <Link href="/accessibility" className={`mt-2 ${small}`}>
              Accessibility
            </Link>
            <p className="mt-2 text-small text-muted">Moon: NASA&apos;s Scientific Visualization Studio</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
