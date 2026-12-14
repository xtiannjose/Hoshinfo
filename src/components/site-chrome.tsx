import { ArrowUpIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";

import { BackToTop } from "@/components/back-to-top";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "../app/globals.css";

/**
 * The site around a page: its styles, the skip link, header and footer. Used by the site's layout and
 * by the 404 page (app/global-not-found.tsx, which renders outside that layout); never by the editor.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      {/* First stop for keyboard users: past the header's links. Focused, it floats over the start of the name, with
          its padding restated after not-sr-only, which zeroes it, and leaves the name a clear target to its right
          (WCAG 2.5.8; audit UX-4). In the page's flow it pushed the page down until the jump, then the page moved up
          by its height, and the jump landed past the content's top. */}
      <a
        href="#main"
        className="sr-only rounded-full bg-ink text-small font-medium text-bg focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
      <BackToTop icon={<ArrowUpIcon weight="bold" className="size-5" aria-hidden />} />
    </>
  );
}
