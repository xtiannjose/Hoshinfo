import { ArrowUpRightIcon, StarIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Boop } from "@/components/boop";
import { ManilaTime } from "@/components/clock";
import { ThemeSwitch } from "@/components/theme-switch";
import { getSite } from "@/content";

// The sections live on the home page, so these work from a case study too.
const sections = [
  { label: "Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "Toolbox", href: "/#toolbox" },
];

const column = "flex flex-col items-start gap-2 text-[15px]";
const link = "py-0.5 text-muted transition-colors hover:text-ink";

/**
 * Four columns that wrap on a phone, so nothing hides behind a menu: the name, the sections, the
 * profiles and Contact, and Manila's time with the theme switch. Not sticky. On the home page it joins
 * the hero's Night band (`.band` in globals.css); z-10 keeps it above the hero's moon.
 */
export function SiteHeader() {
  const site = getSite();
  const out = { target: "_blank", rel: "noreferrer" };
  return (
    <header className="relative z-10">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start gap-x-12 gap-y-6 border-b border-line pt-7 pb-6">
          {/* Its own row below 1024 px, so the three columns below it stay side by side. */}
          <div className="flex-[1_1_100%] lg:flex-[1_1_260px]">
            <Link href="/" className="inline-flex items-center gap-3">
              <Boop rotate={24} scale={1.18} fromParent>
                <StarIcon weight="fill" className="size-6 text-star" aria-hidden />
              </Boop>
              <span className="text-[22px] font-extrabold tracking-[0.01em] uppercase wdth-140">{site.brand}</span>
            </Link>
          </div>
          <nav aria-label="Main" className={`flex-[0_1_140px] ${column}`}>
            {sections.map(({ label, href }) => (
              <Link key={href} href={href} className={link}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={`flex-[0_1_140px] ${column}`}>
            <a href={site.github} {...out} className={link}>
              GitHub <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
            </a>
            <a href={site.linkedin} {...out} className={link}>
              LinkedIn <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
            </a>
            {/* The footer, on every page. */}
            <a href="#contact" className={link}>
              Contact
            </a>
          </div>
          <div className={`flex-[0_1_200px] ${column}`}>
            <p className="py-0.5 text-muted">{site.location}</p>
            <ManilaTime />
            <ThemeSwitch />
          </div>
        </div>
      </div>
    </header>
  );
}
