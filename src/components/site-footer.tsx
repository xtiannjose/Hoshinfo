import { ArrowRightIcon, ArrowUpRightIcon, StarIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Year } from "@/components/clock";
import { getSite } from "@/content";

const small = "py-0.5 text-[13px] font-semibold tracking-[0.08em] uppercase";

/**
 * The name set as wide as the page (decoration, hidden from screen readers), then the site's links on the
 * left and, on the right, the page's one email link, the copyright and the moon's credit. id="contact": the
 * header's Contact leads here.
 */
export function SiteFooter() {
  const site = getSite();
  const out = { target: "_blank", rel: "noreferrer" };
  return (
    <footer id="contact" className="border-t border-line">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        {/* Sized to the container (cqi): one line 96% of its width, or on a phone two lines, "★ Christian" then
            "Jose", the first 96% wide; measured at 375 to 1920 px, with the margin left for other browsers' type
            (F-3). A different name needs new sizes. */}
        <div className="@container">
          <p
            aria-hidden
            className="pt-[clamp(40px,5vw,72px)] pb-[clamp(28px,3vw,44px)] text-center text-[13.3cqi] leading-[0.95] font-[1000] tracking-[0.01em] uppercase wdth-151 sm:text-[9.2cqi]"
          >
            <StarIcon weight="fill" className="mr-[0.3em] inline size-[0.78em] align-[-0.04em] text-star" />
            {site.name}
          </p>
        </div>
        {/* pb-24: at the page's end the Back to top button (44 px, 16 to 24 px from the corner) clears the text. */}
        <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-8 border-t border-line pt-7 pb-24">
          <nav aria-label="Footer" className="flex flex-[1_1_200px] flex-col items-start gap-2">
            {[
              ["Work", "/#work"],
              ["Experience", "/#experience"],
              ["Toolbox", "/#toolbox"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className={small}>
                {label} <ArrowRightIcon className="inline size-3" aria-hidden />
              </Link>
            ))}
            <a href={site.github} {...out} className={`mt-2 ${small}`}>
              GitHub <ArrowUpRightIcon className="inline size-3" aria-hidden />
            </a>
            <a href={site.linkedin} {...out} className={small}>
              LinkedIn <ArrowUpRightIcon className="inline size-3" aria-hidden />
            </a>
          </nav>
          <div className="flex flex-[1_1_260px] flex-col items-end gap-2 text-right">
            <a
              href={`mailto:${site.email}`}
              className="mb-2 text-lg font-medium break-all underline decoration-star decoration-2 underline-offset-[5px] transition-colors hover:text-star-ink"
            >
              {site.email}
            </a>
            <p className="text-[15px]">
              © <Year /> {site.name}
            </p>
            <p className="text-[15px] text-muted">All rights reserved</p>
            <p className="mt-2 text-[13px] text-muted">Moon: NASA&apos;s Scientific Visualization Studio</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
