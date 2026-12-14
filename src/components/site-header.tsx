import { ArrowUpRightIcon, StarIcon, SunIcon, TimerIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { ManilaTime } from "@/components/clock";
import { NewTabNote, newTab } from "@/components/new-tab";
import { ThemeSwitch } from "@/components/theme-switch";
import { getSite } from "@/content";

// The sections live on the home page, so these work from a case study too.
const sections = [
  { label: "Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "Toolbox", href: "/#toolbox" },
];

// On a phone (below 640 px) the columns become rows: the links side by side, wrapping (F-6).
const column = "flex flex-col items-start gap-2 text-body max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-5 max-sm:gap-y-1";
const link = "py-0.5 text-muted transition-colors hover:text-ink";
// A small caption over each column from 640 px, as editorial sites title theirs (F-6), in sentence case (unslop audit, 2026-12-14).
const caption = "pb-1 text-label font-semibold text-muted max-sm:hidden";

/**
 * Four columns, each under a small caption, so nothing hides behind a menu: the name, the sections, the
 * profiles and Email under Contact, and Manila's time with the theme switch. On a phone it shortens to the name and the
 * switch on one row, then the links in wrapping rows; the time moves to the footer (F-6). Not sticky. On the
 * home page it joins the hero's Night band (`.band` in globals.css); z-10 keeps it above the hero's moon.
 */
export function SiteHeader() {
  const site = getSite();
  return (
    <header className="relative z-10">
      <div className="page-column">
        <div className="flex flex-wrap items-start gap-x-12 gap-y-6 border-b border-line pt-7 pb-6 max-sm:items-center max-sm:gap-x-4 max-sm:gap-y-3 max-sm:pt-5 max-sm:pb-4">
          {/* Its own row from 640 to 1023 px, so the three columns below it stay side by side; on a phone it
              shares the first row with the theme switch. */}
          <div className="flex-1 sm:flex-[1_1_100%] lg:flex-[1_1_260px]">
            <Link href="/" className="inline-flex items-center gap-3 max-sm:gap-2">
              <span className="boop inline-flex">
                <StarIcon weight="fill" className="size-6 text-star max-sm:size-5" aria-hidden />
              </span>
              {/* A wordmark, outside the type scale (docs/specs/type-scale.md, non-goals). */}
              {/* eslint-disable-next-line no-restricted-syntax */}
              <span className="text-[22px] font-extrabold tracking-[0.01em] uppercase wdth-140 max-sm:text-[19px]">{site.brand}</span>
            </Link>
          </div>
          <nav aria-label="Main" className={`flex-[0_1_140px] max-sm:order-3 max-sm:basis-full ${column}`}>
            <p className={caption}>Sections</p>
            {sections.map(({ label, href }) => (
              <Link key={href} href={href} className={link}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={`flex-[0_1_140px] max-sm:order-4 max-sm:basis-full ${column}`}>
            {/* "Contact", as the column holds an in-page link beside the profiles; "Elsewhere" did not fit it (audit
                SLOP-11). */}
            <p className={caption}>Contact</p>
            <a href={site.github} {...newTab} className={link}>
              GitHub <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
              <NewTabNote />
            </a>
            <a href={site.linkedin} {...newTab} className={link}>
              LinkedIn <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
              <NewTabNote />
            </a>
            {/* The footer's email link, on every page. */}
            <a href="#contact" className={link}>
              Email
            </a>
          </div>
          {/* ponytail: on a phone this column shows beside the name (order-2) but is reached after the links, as one
              order in the markup cannot match both layouts and it follows the wider one, where the column comes last
              (WCAG 2.4.3; audit UX-8). Upgrade: a phone-only copy of the switch beside the name, the other hidden there. */}
          <div className={`flex-[0_1_200px] max-sm:order-2 max-sm:flex-none ${column}`}>
            <p className={caption}>Local time</p>
            <p className="py-0.5 text-muted max-sm:hidden">{site.location}</p>
            <ManilaTime className="max-sm:hidden" />
            {/* Drawn here, on the server, so no icon code ships to the browser (T-39). Auto runs on the clock, hence the
                stopwatch. */}
            <ThemeSwitch
              icons={{
                auto: <TimerIcon className="size-4" aria-hidden />,
                day: <SunIcon className="size-4" aria-hidden />,
                night: <StarIcon className="size-4" aria-hidden />,
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
