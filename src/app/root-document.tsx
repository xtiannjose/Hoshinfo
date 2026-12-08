import { Roboto_Flex } from "next/font/google";
import type { ReactNode } from "react";

import { THEME_SCRIPT } from "@/components/theme";

// ADR-0007: Roboto Flex sets all the text, downloaded at build time and served from the site (font-src 'self').
// Only the width and grade axes besides weight: every axis adds preloaded bytes that delay the hero on a slow
// phone. The grade is for light text on navy (--grad, globals.css; F-6).
const robotoFlex = Roboto_Flex({
  variable: "--font-roboto-flex",
  subsets: ["latin"],
  axes: ["wdth", "GRAD"],
});

/**
 * The document around every page: fonts and theme, and no styles, so the editor under /keystatic keeps its own
 * look. Used by the root layout and by the 404 page (global-not-found.tsx), which renders outside it. In app/,
 * as Next's lint rule allows a <head> element only there.
 */
export function RootDocument({ children }: { children: ReactNode }) {
  return (
    // The theme script sets data-theme before React hydrates, hence suppressHydrationWarning.
    // data-scroll-behavior: Next turns the CSS smooth scroll off while it changes pages, so a click to another page
    // jumps to it instead of gliding past the header (T-20; node_modules/next/dist/docs/messages/missing-data-scroll-behavior.md).
    // In-page links stay smooth.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${robotoFlex.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
