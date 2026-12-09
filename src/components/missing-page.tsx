import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Labels } from "@/components/labels";
import { Section } from "@/components/section";
import { readProjects } from "@/content";

/**
 * The 404 page's content in the site's own language (docs/specs/portfolio-ideas.md, idea 3): what happened, the way
 * home as a text link, and each case study as its name with its labels and tagline.
 */
export function MissingPage() {
  return (
    // No bottom padding of its own: the Section's leaves the room every page has above the footer (audit UX-3).
    <div className="page-column pt-20 md:pt-28">
      <header className="rise flex flex-col gap-4">
        <p className="text-small tracking-caps text-muted uppercase tabular-nums">404</p>
        <h1 className="max-w-[14em] text-display font-extrabold text-balance wdth-125">This page could not be found</h1>
        <p className="max-w-[52ch] text-lead text-muted">The address may be mistyped, or the page has moved.</p>
        <p className="text-body">
          <Link href="/" className="gold-underline font-semibold">
            Home page <ArrowRightIcon className="inline size-3.5" aria-hidden />
          </Link>
        </p>
      </header>
      <div className="mt-group">
        <Section id="case-studies" label="Case studies">
          <ul className="flex flex-col gap-row">
            {readProjects().map((project) => (
              <li key={project.slug} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                  <Link href={`/projects/${project.slug}`} className="text-title font-extrabold wdth-125 transition-colors hover:text-star-ink">
                    {project.name}
                  </Link>
                  <Labels stack={project.stack ?? []} live={Boolean(project.live)} />
                </div>
                <p className="max-w-[38em] text-body text-muted">{project.tagline}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
