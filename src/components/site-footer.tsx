import { ArrowRightIcon, ArrowUpIcon, ArrowUpRightIcon, StarIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Year } from "@/components/clock";
import { getSite } from "@/content";

const small = "py-0.5 text-[13px] font-semibold tracking-[0.08em] uppercase";
const reading = "font-serif text-[15px]";

/**
 * The contact section and the colophon in one: a large line with the page's one email link, the name set
 * as wide as the page (decoration, hidden from screen readers), then navigation, credits and the copyright.
 */
export function SiteFooter() {
  const site = getSite();
  const out = { target: "_blank", rel: "noreferrer" };
  return (
    <footer id="contact" className="border-t border-line">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-4 border-b border-line py-[clamp(48px,6vw,88px)]">
          <h2 className="font-serif text-[clamp(40px,5.4vw,82px)] leading-[1.05] tracking-[-0.015em]">Have a project in mind?</h2>
          <a
            href={`mailto:${site.email}`}
            className="font-serif text-[clamp(22px,2vw,30px)] break-all italic underline decoration-star decoration-2 underline-offset-[7px]"
          >
            {site.email} <ArrowRightIcon className="inline size-[0.8em]" aria-hidden />
          </a>
        </div>
        {/* Sized to the container (cqi): one line about 97% of its width, or on a phone two lines, "★ Christian"
            then "Jose", so it never overflows. */}
        <div className="@container">
          <p
            aria-hidden
            className="pt-[clamp(40px,5vw,72px)] pb-[clamp(28px,3vw,44px)] text-center text-[12cqi] leading-[0.95] font-[1000] tracking-[0.01em] uppercase wdth-151 sm:text-[7.7cqi]"
          >
            <StarIcon weight="fill" className="mr-[0.3em] inline size-[0.78em] align-[-0.04em] text-star" />
            {site.name}
          </p>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-8 border-t border-line pt-7 pb-9">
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
          <div className="flex flex-[1_1_260px] flex-col items-center gap-2 text-center">
            <p className={`${reading} text-muted`}>
              Designed and built with <StarIcon weight="fill" className="inline size-3 align-[-1px] text-star" aria-hidden />
              <span className="sr-only">a star</span> by
            </p>
            <p className="text-[26px] leading-tight font-black tracking-[0.01em] uppercase wdth-140">{site.name}</p>
            <p className={`max-w-[24em] ${reading} leading-normal text-muted`}>
              Set in Roboto Flex and Bodoni Moda. Moon from NASA&apos;s Scientific Visualization Studio. The colours follow
              your clock: Day from 6 AM, Night from 6 PM.
            </p>
          </div>
          <div className="flex flex-[1_1_200px] flex-col items-end gap-2 text-right">
            <p className={reading}>
              © <Year /> {site.name}
            </p>
            <p className={`${reading} text-muted`}>All rights reserved</p>
            {/* #top scrolls to the top of any page, no element needed (HTML's scroll-to-fragment rules). */}
            <a href="#top" className={`mt-2 ${small}`}>
              Back to top <ArrowUpIcon className="inline size-3" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
