import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { Cover } from "@/components/cover";
import { EditLink } from "@/components/edit-link";
import { Labels } from "@/components/labels";
import { NewTabNote, newTab } from "@/components/new-tab";
import { PageTop } from "@/components/page-top";
import { Section } from "@/components/section";
import {
  careerSpan,
  getExperience,
  getProjects,
  getSite,
  getToolbox,
  getWork,
  usedIn,
  type Role,
  type Shot as ShotData,
  type Tint,
} from "@/content";

// Imported, not served from public/, so its address carries a hash and may be cached for good; public/ files go out
// with max-age=0, and a returning visitor asked again for the moon before it could paint (audit PERF-SEO-7).
import moon from "./moon.webp";

export default function Home() {
  const site = getSite();
  const roles = getExperience();
  const projects = getProjects();
  const work = getWork();
  // One group per company, in the order of its first project.
  const companies = [...new Set(work.map((item) => item.company))].map((company) => ({
    company,
    items: work.filter((item) => item.company === company),
  }));

  // The site's name and its owner for search engines, from the content alone (ADR-0006). A data block the browser never
  // runs; "<" is escaped so no content can close the tag (node_modules/next/dist/docs/app/guides/json-ld.md).
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: site.brand, url: site.url },
      {
        "@type": "Person",
        name: site.name,
        url: site.url,
        jobTitle: site.role,
        // Where the content says you work, as a named place: it holds "City, Country" as one line, and a PostalAddress's
        // locality would be the city alone.
        workLocation: { "@type": "Place", name: site.location },
        sameAs: [site.github, site.linkedin],
      },
    ],
  };

  return (
    <>
      <PageTop />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero site={site} />
      {/* .paper: the page's own ground, so the sections cover the band as they scroll up over it (F-6). */}
      <div className="paper relative z-10">
        <div className="page-column">
          {/* The old Projects section's anchor, so links to /#projects still land on Selected work. */}
          <div id="projects" />
          <Section id="work" label="Selected work" line={site.projectsIntro} edit={{ path: "collection/projects", label: "Edit or add personal projects" }}>
            <div className="flex flex-col gap-section">
              {companies.map(({ company, items }) => (
                <Group key={company} name={`At ${company}`}>
                  {items.map((item) => (
                    <Entry
                      key={item.slug}
                      tint={item.tint}
                      slug={item.slug}
                      name={item.name}
                      edit={`collection/work/item/${item.slug}`}
                      company={item.company}
                      stack={item.stack}
                      line={item.summary}
                      shot={item.shots[0]}
                      live={item.live}
                    />
                  ))}
                </Group>
              ))}
              {projects.length > 0 && (
                <Group name="My own products">
                  {projects.map((project) => (
                    <Entry
                      key={project.slug}
                      tint={project.tint}
                      slug={project.slug}
                      name={project.name}
                      edit={`collection/projects/item/${project.slug}`}
                      stack={project.stack}
                      line={project.tagline}
                      shot={project.cover}
                      live={project.live}
                      href={`/projects/${project.slug}`}
                    />
                  ))}
                </Group>
              )}
            </div>
          </Section>
          <Experience roles={roles} />
          <Toolbox groups={getToolbox()} items={[...projects, ...work]} />
        </div>
      </div>
    </>
  );
}

// Keeps the text legible where it crosses the moon on narrow screens (--over-moon in globals.css). With the
// moon dimmed to 60%, the text measured at least 6.5:1 on screenshots at 375 and 768 px. From 1024 px the moon sits
// beside the text, where the halo would only show as a faint dark box (audit UX-14).
const overMoon = "max-lg:[text-shadow:var(--over-moon)]";

/**
 * The opening: the role and location, then one headline (thin, then heavy and wide), over NASA's moon
 * (public domain, credited in the footer). `.band` keeps it, and the header above, in the Night palette in
 * both themes (globals.css).
 */
function Hero({ site }: { site: ReturnType<typeof getSite> }) {
  const rise = (i: number) => ({ "--i": i }) as CSSProperties;
  return (
    // At least as tall as the moon (its width, 48vw, plus its top offset), so the band never cuts it flat; the
    // text sits in the middle. From 1024 px it is no taller than the window minus the header and a 256px peek, never
    // under 320px, with tighter padding, and the moon takes the band's height instead, so a laptop's first screen
    // shows the work below (docs/specs/band-height.md, approach C; audit F-07).
    // ponytail: 190px is the header's height from 1024 px, written in. A taller header pushes the work down and the
    // browser test "a laptop window's first screen" fails; a shorter one only leaves a larger peek, which no test
    // notices. Upgrade: a CSS variable set from the header's own height.
    <section className="band band-hold relative flex min-h-[clamp(320px,52vw,780px)] flex-col justify-center overflow-hidden lg:min-h-[max(320px,min(clamp(320px,52vw,780px),calc(100svh_-_190px_-_256px)))]">
      <Image
        src={moon}
        alt=""
        // Eager, and fetched ahead of the fonts: on phones the headline is the page's largest paint (T-20), but on
        // wide screens the moon can be, and a plain preload left it queued behind the fonts (PR #32). Next 16 advises
        // fetchPriority over preload (node_modules/next/dist/docs/app/api-reference/components/image.md, line 290).
        loading="eager"
        fetchPriority="high"
        // As the CSS below: 48vw, never under 200px or over 720px. From 1024 px the moon is as tall as the band less its
        // top offset above and below (2 * clamp(8px, 2vw, 32px), written min(64px, 4vw) here), and a quarter of it sits
        // past the right edge at any size; 446px is the header's 190px plus the 256px peek, in px and svh in both
        // places so they agree. It assumes the band at its min-height: a headline edited to three lines grows the band,
        // and the moon is then drawn larger than sizes says.
        sizes="(min-width: 1024px) min(720px, 48vw, calc(max(320px, 100svh - 446px) - min(64px, 4vw))), max(200px, 48vw)"
        // From 1024 px its right edge follows the page's column, not the window, so on a monitor wider than the column
        // (88rem) it stays beside the headline rather than drifting to the window's edge (audit UX-6).
        className="pointer-events-none absolute top-[clamp(8px,2vw,32px)] right-[clamp(-260px,-10vw,-60px)] w-[clamp(200px,48vw,720px)] opacity-85 brightness-[.6] lg:right-[max(0px,calc((100%_-_var(--container-page))/2))] lg:h-[calc(100%_-_2*clamp(8px,2vw,32px))] lg:w-auto lg:max-w-[clamp(200px,48vw,720px)] lg:min-w-[200px] lg:translate-x-1/4 lg:object-contain lg:brightness-[.75]"
      />
      <div
        className={`page-column relative flex w-full flex-col gap-7 pt-[clamp(72px,9vw,140px)] pb-[clamp(80px,9vw,140px)] lg:pt-[min(clamp(72px,9vw,140px),7svh)] lg:pb-[min(clamp(80px,9vw,140px),7svh)] ${overMoon}`}
      >
        <div className="rise flex items-center gap-3" style={rise(0)}>
          <p className="text-small tracking-caps text-muted uppercase">
            {site.role}, {site.location}
          </p>
          <EditLink path="singleton/site" label="Edit site details: name, role, links and intro lines" />
        </div>
        {/* A word too wide for the line breaks rather than running past the band, which clips it: only with wider text
            spacing on a 320 px phone does "production." not fit (audit UX-5). */}
        <h1
          className="rise max-w-[9.8em] text-display font-[250] text-balance wrap-break-word"
          style={rise(1)}
        >
          {site.headline} <span className="font-black tracking-[-0.005em] wdth-151">{site.headlineEmphasis}</span>
        </h1>
      </div>
    </section>
  );
}

function Experience({ roles }: { roles: Role[] }) {
  return (
    <Section
      id="experience"
      label="Experience"
      line={careerSpan(roles.map((role) => role.period))}
      edit={{ path: "singleton/experience", label: "Edit experience" }}
    >
      <ol>
        {roles.map((role) => {
          const external = role.href?.startsWith("http");
          const Arrow = external ? ArrowUpRightIcon : ArrowRightIcon;
          const title = (
            <>
              {role.title} <span className="font-normal text-muted">· {role.org}</span>
            </>
          );
          return (
            <li key={`${role.org} ${role.period}`} className="flex flex-wrap gap-x-8 gap-y-1.5 border-b border-line py-6 first:pt-0.5">
              <p className="flex-[0_0_150px] pt-1 text-small text-muted tabular-nums">{role.period}</p>
              <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2">
                <h3 className="text-lead font-semibold">
                  {role.href ? (
                    // A section of this page (such as one of the iOne projects) or an outside link.
                    <a href={role.href} {...(external ? newTab : {})} className="transition-colors hover:text-star-ink">
                      {title} <Arrow className="inline size-4" aria-hidden />
                      {external && <NewTabNote />}
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                <p className="max-w-[38em] text-body text-muted">{role.summary}</p>
                {role.highlights.length > 0 && (
                  <ul className="mt-1 max-w-[42em] list-disc space-y-1.5 pl-4 text-small text-muted">
                    {role.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Group({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-section">
      <h3 className="-mb-6 border-b border-line pb-3.5 text-lead font-medium text-muted">{name}</h3>
      {children}
    </div>
  );
}

/**
 * One project: its title with small labels, a cover (the desktop screen on a tinted backdrop, the phone
 * screen over its corner) and a line with the links. Own projects link their case study; the iOne ones
 * only a live site, since their code is the company's.
 */
function Entry({
  tint,
  slug,
  name,
  edit,
  company,
  stack,
  line,
  shot,
  live,
  href,
}: {
  /** The cover's backdrop, the project's own pick. */
  tint: Tint;
  slug: string;
  name: string;
  edit: string;
  /** The company it was built for; none for the owner's own product. */
  company?: string;
  stack: string[];
  line: string;
  shot?: ShotData;
  live?: string;
  href?: string;
}) {
  const cover = <Cover shot={shot} tint={tint} />;
  return (
    <article id={slug} aria-labelledby={`${slug}-title`} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-3">
          <h4 id={`${slug}-title`} className="text-title font-extrabold wdth-125">
            {name}
          </h4>
          <EditLink path={edit} label={`Edit ${name}`} />
        </div>
        <Labels company={company} stack={stack} live={Boolean(live)} />
      </div>
      {href ? (
        <Link href={href} aria-label={`${name} case study`} className="block transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 motion-reduce:transition-none">
          {cover}
        </Link>
      ) : (
        cover
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="max-w-[38em] text-body text-muted">{line}</p>
        {/* Its own row when it does not fit beside the line, as before; within it the links may wrap, each kept whole,
            so wider text spacing on a 320 px phone does not push the page sideways (audit UX-5). */}
        <p className="flex max-w-full shrink-0 flex-wrap gap-x-5 gap-y-2 text-body">
          {/* Named for their project, for a screen reader's list of links, and starting with the words on screen (WCAG
              2.5.3). A label, not hidden text: browsers differ in the space they put around hidden text (audit UX-9). */}
          {href && (
            <Link
              href={href}
              aria-label={`Case study: ${name}`}
              className="gold-underline font-semibold whitespace-nowrap"
            >
              Case study <ArrowRightIcon className="inline size-3.5" aria-hidden />
            </Link>
          )}
          {live && (
            <a
              href={live}
              {...newTab}
              aria-label={`Live: ${name} (opens in a new tab)`}
              className="whitespace-nowrap text-muted transition-colors hover:text-ink"
            >
              Live <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
            </a>
          )}
          {!href && <span className="text-muted">Company code, kept private</span>}
        </p>
      </div>
    </article>
  );
}

function Toolbox({ groups, items }: { groups: { group: string; tools: string[] }[]; items: { name: string; stack: string[] }[] }) {
  return (
    <Section id="toolbox" label="Toolbox" line="What I build with, and where each tool is used." edit={{ path: "singleton/toolbox", label: "Edit the toolbox" }}>
      {/* Two groups to a row on a phone, not one long column: two 140 px groups and a 24 px gap need 304 px, and a
          360 px page leaves 328; below about 336 px each group takes a row again (docs/specs/portfolio-ideas.md, idea 10). */}
      <div className="flex flex-wrap gap-x-6 gap-y-row sm:gap-x-12">
        {groups.map(({ group, tools }) => (
          <div key={group} className="flex-[1_1_140px] sm:flex-[1_1_180px]">
            <h3 className="text-label font-medium tracking-caps text-muted uppercase">{group}</h3>
            <ul className="mt-3.5 space-y-3">
              {tools.map((tool) => {
                const where = usedIn(tool, items);
                return (
                  <li key={tool}>
                    <p className="text-lead">{tool}</p>
                    {/* Each name a whole box, so "iOne website" moves to the next line together rather than break into
                        what reads as two; one wider than its column still wraps inside it (audit UX-15). The comma goes in
                        the box too, so a line never starts with it; only the space after it is a place to break, and a
                        name whose comma does not fit its column wraps inside the box like a longer name (T-35).
                        Keyed by place, as a project and a work item may share a name. */}
                    {where.length > 0 && (
                      <p className="mt-0.5 text-small leading-snug text-muted">
                        {where.map((name, i) => (
                          <span key={i}>
                            <span className="inline-block max-w-full">{i < where.length - 1 ? `${name},` : name}</span>
                            {i < where.length - 1 && " "}
                          </span>
                        ))}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
