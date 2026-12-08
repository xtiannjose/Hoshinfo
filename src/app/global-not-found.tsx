import type { Metadata } from "next";

import { RootDocument } from "@/app/root-document";
import { MissingPage } from "@/components/missing-page";
import { SiteChrome } from "@/components/site-chrome";
import { getSite } from "@/content";

export function generateMetadata(): Metadata {
  const site = getSite();
  return { title: `Page not found | ${site.brand}`, description: site.description };
}

// Any address no route matches (e.g. /foo), and unknown case studies, which src/proxy.ts sends here. Not a root
// not-found.tsx: Next sends that one with every page, with its chrome and a third copy of the site's CSS; this one
// is served only for a 404, so it brings its own document (experimental.globalNotFound, next.config.ts; audit DEV-6).
export default function GlobalNotFound() {
  return (
    <RootDocument>
      <SiteChrome>
        <MissingPage />
      </SiteChrome>
    </RootDocument>
  );
}
