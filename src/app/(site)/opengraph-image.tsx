import { ogCard, ogSize } from "@/components/og-card";
import { getSite, readProjects, roleInTitle } from "@/content";

// Says what the card shows, from the same fields, rather than describing the template (audit SLOP-1). A plain string
// export, read at build time (node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/opengraph-image.md, "alt").
const site = getSite();
const names = readProjects().map((p) => p.name);
export const alt = `${site.name}, ${roleInTitle(site.role)} in ${site.location}: ${names.join(", ")}`;
export const size = ogSize;
export const contentType = "image/png";

/**
 * The home page's link preview: who and where, the name, the Selected work line (what the site holds, set in the
 * editor) and the case studies' names. It no longer says "Portfolio" or repeats the role (audit SLOP-1).
 */
export default function OpengraphImage() {
  return ogCard({
    label: `${site.role}, ${site.location}`,
    title: site.name,
    line: site.projectsIntro,
    footer: names.join("  ·  "),
  });
}
