import type { ReactNode } from "react";

import { BackToTop } from "@/components/back-to-top";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "../app/globals.css";

/**
 * The site around a page: its styles, the skip link, header and footer. Used by the site's layout and
 * by the root 404 page (which renders outside that layout); never by the editor.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      {/* First stop for keyboard users: past the header's links. Focused, it takes its own room above the header
          rather than covering the name, with its padding restated after not-sr-only, which zeroes it (audit UX-4). */}
      <a
        href="#main"
        className="sr-only rounded-full bg-ink text-small font-medium text-bg focus:not-sr-only focus:m-3 focus:self-start focus:px-4 focus:py-2.5"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
    </>
  );
}
