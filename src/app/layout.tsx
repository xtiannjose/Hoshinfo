import { RootDocument } from "@/app/root-document";

/**
 * The one root layout: just the document, fonts and theme (RootDocument). It loads no styles, so the editor under
 * /keystatic keeps its own look; the site's styles and chrome come with SiteChrome, which the site's layout and the
 * 404 page use.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return <RootDocument>{children}</RootDocument>;
}
