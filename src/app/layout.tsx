import { Bodoni_Moda, Roboto_Flex } from "next/font/google";

import { THEME_SCRIPT } from "@/components/theme";

// ADR-0001: Roboto Flex for the name, headlines, labels and navigation (its width and optical-size axes
// give the thin and the heavy, extra-wide styles), Bodoni Moda for reading text. next/font downloads both
// at build time and serves them from the site, so font-src 'self' holds and no request goes to Google.
// Width and weight only: the optical-size axis made the file 192 KB, and every preloaded byte delays the
// hero on a slow phone (Lighthouse 0.84 against the 0.85 budget on PR #32).
const robotoFlex = Roboto_Flex({
  variable: "--font-roboto-flex",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Reading text, below the hero: not preloaded, so it never queues ahead of the moon and the headline;
// it swaps in when it arrives (next/font sizes the fallback to match, so nothing shifts).
const bodoniModa = Bodoni_Moda({
  variable: "--font-bodoni-moda",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  preload: false,
});

/**
 * The one root layout: just the document, fonts and theme. It loads no styles, so the editor under
 * /keystatic keeps its own look; the site's styles and chrome come with SiteChrome, which the site's
 * layout and the 404 page use.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script sets data-theme before React hydrates, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning className={`${robotoFlex.variable} ${bodoniModa.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
