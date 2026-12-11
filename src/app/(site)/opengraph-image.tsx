import { ogCard, ogSize } from "@/components/og-card";
import { getSite, getWork, readProjects, roleInTitle } from "@/content";

/** Who and where, as the hero reads it: "Software developer in Manila, Philippines". */
const who = (site: ReturnType<typeof getSite>) => `${site.role} in ${site.location}`;
/** Every project, in the home page's order (the iOne work, then the owner's own), as the card's line counts them. */
const names = () => [...getWork(), ...readProjects()].map((p) => p.name);

// Says what the card shows, from the same fields, rather than describing the template (audit SLOP-1). A plain string
// export, read once at build time (node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md, "alt").
const site = getSite();
export const alt = `${site.name}, ${roleInTitle(who(site))}: ${names().join(", ")}`;
export const size = ogSize;
export const contentType = "image/png";

/**
 * The home page's link preview: who and where, the name, the Selected work line (what the site holds, set in the
 * editor) and every project's name, which that line counts. It no longer says "Portfolio" or repeats the role (audit
 * SLOP-1). Read on each render, so an editor save shows on the dev server without a restart.
 */
export default function OpengraphImage() {
  const site = getSite();
  return ogCard({
    label: who(site),
    title: site.name,
    line: site.projectsIntro,
    footer: names().join("  ·  "),
  });
}
