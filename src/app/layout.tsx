import { Roboto_Flex } from "next/font/google";

import { THEME_SCRIPT } from "@/components/theme";

// ADR-0002: Roboto Flex sets all the text; its weight and width axes give the thin and the heavy, extra-wide
// styles. next/font downloads it at build time and serves it from the site, so font-src 'self' holds and no
// request goes to Google. Width, weight and grade: the optical-size axis made the file 192 KB, and every preloaded byte delays the
// hero on a slow phone (Lighthouse 0.84 against the 0.85 budget on PR #32). The grade axis (GRAD, for Night's lighter text,
// globals.css) took the preloaded Latin file from 59.5 to 81.9 KB, and left the home page's largest paint where it was
// (local Lighthouse, five runs each: 3,527 and 3,541 ms), since that paint was then the moon, fetched ahead of the font (F-4).
const robotoFlex = Roboto_Flex({
  variable: "--font-roboto-flex",
  subsets: ["latin"],
  axes: ["wdth", "GRAD"],
});

/**
 * The one root layout: just the document, fonts and theme. It loads no styles, so the editor under
 * /keystatic keeps its own look; the site's styles and chrome come with SiteChrome, which the site's
 * layout and the 404 page use.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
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
