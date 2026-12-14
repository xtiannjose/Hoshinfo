import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Architecture } from "@/components/architecture";
import { Cover } from "@/components/cover";
import { EditLink } from "@/components/edit-link";
import { chip, Labels } from "@/components/labels";
import { NewTabNote, newTab } from "@/components/new-tab";
import { Section } from "@/components/section";
import { PageTop } from "@/components/page-top";
import { PhoneInset, Shot } from "@/components/shot";
import { getProject, getProjects, getSite, readProjects } from "@/content";

// Every known case study is prerendered whole, so it still opens instantly; only an unknown address
// (rendered on request) waits for its params. This tells Next's dev-time instant-navigation check so.
export const instant = false;

export function generateStaticParams() {
  return readProjects().map((project) => ({ slug: project.slug }));
}

// Reads only the JSON (no screenshots): it also runs at request time for unknown addresses.
export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = readProjects().find((p) => p.slug === slug);
  if (!project) return {};
  const url = `/projects/${project.slug}`;
  return {
    title: project.name,
    description: project.tagline,
    alternates: { canonical: url },
    // Its own openGraph replaces the layout's whole, so it names the site again (audit DEV-9).
    openGraph: { type: "article", siteName: getSite().brand, title: project.name, description: project.tagline, url },
  };
}

// A text link, as on the home page: underlined in gold, with an arrow for where it leads.
const textLink = "gold-underline font-semibold";

/** The page: PageTop first, so a click from a page scrolled a little still lands at the top (T-30), then the case study. */
export default function ProjectPage(props: PageProps<"/projects/[slug]">) {
  return (
    <>
      <PageTop />
      <CaseStudy {...props} />
    </>
  );
}

/**
 * A case study in the home page's language (docs/specs/case-study-redesign.md): the name with the home page's
 * labels and the first image on the project's tinted cover, then label-left sections, the owner's role, problem
 * and outcome among them once written, and the next project as its cover.
 */
async function CaseStudy({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  // A guard only: src/proxy.ts sends an unknown address to the 404 page before this runs. If it ever ran, the answer
  // is still a 404, but Next's own plain page, as there is no not-found.tsx: one would ship with every page (DEV-6).
  if (!project) notFound();

  const desktops = project.gallery.filter((shot) => shot.kind === "desktop");
  const phones = [project.phone, ...project.gallery.filter((shot) => shot.kind === "phone")];
  // With their screenshots: the next one ends the page as its cover.
  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length];
  const edit = { path: `collection/projects/item/${project.slug}`, label: `Edit ${project.name}` };
  // The owner's own words: each its own section once written in the editor, absent until then (F-8).
  const story = [
    { id: "role", label: "My role", text: project.role },
    { id: "problem", label: "The problem", text: project.problem },
    { id: "outcome", label: "Outcome and what I learned", text: project.outcome },
  ].filter((part) => part.text);

  // The sections from Overview on, each only once it has content. "On this page" and the sections are both drawn from
  // this one list, so a link cannot lead to a section the page leaves out (docs/specs/last-portfolio-ideas.md, idea 2;
  // audit EGM-IR-11).
  const sections: { id: string; label: string; body: ReactNode }[] = [
    {
      id: "overview",
      label: "Overview",
      body: (
        <div className="flex max-w-[62ch] flex-col gap-6">
          <p className="text-lead">{project.summary}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2 text-body">
            {project.live && (
              <a href={project.live} {...newTab} className={textLink}>
                Live site <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
                <NewTabNote />
              </a>
            )}
            <a href={project.code} {...newTab} className={textLink}>
              Code <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
              <NewTabNote />
            </a>
          </p>
          <ul aria-label="Built with" className="flex flex-wrap gap-1.5">
            {project.stack.map((tool) => (
              <li key={tool} className={`${chip} border border-line text-ink`}>
                {tool}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    ...story.map(({ id, label, text }) => ({
      id,
      label,
      // The editor's line breaks are the owner's paragraphs.
      body: <p className="max-w-[62ch] text-lead whitespace-pre-line">{text}</p>,
    })),
    {
      id: "features",
      label: "What it does",
      body: project.features.length > 0 && (
        <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {project.features.map((feature) => (
            <li key={feature} className="text-body text-muted">
              {feature}
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "build",
      label: "Decisions",
      body: project.build.length > 0 && (
        <dl className="grid gap-x-8 gap-y-row sm:grid-cols-2">
          {project.build.map((item) => (
            <div key={item.title}>
              <dt className="font-medium">{item.title}</dt>
              <dd className="mt-2 text-small text-muted">{item.body}</dd>
              {/* Its record in the project's repository, where the options not taken are written down
                  (docs/specs/last-portfolio-ideas.md, idea 8); named with the item, as each item has its own. */}
              {item.record && (
                <dd className="mt-2 text-small">
                  <a href={item.record} {...newTab} className={textLink}>
                    {/* The hidden words sit apart from the visible ones (Chromium adds a space at a hidden span), so they
                        read "Decision record for <title>". */}
                    Decision record<span className="sr-only"> for {item.title}</span>{" "}
                    <ArrowUpRightIcon className="inline size-3" aria-hidden />
                    <NewTabNote />
                  </a>
                </dd>
              )}
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: "architecture",
      label: "How it fits together",
      body: project.architecture.length > 0 && <Architecture tiers={project.architecture} />,
    },
    {
      // The images' sizes below follow the layout (audit DEV-3): from 956 px a Section puts its content beside its
      // label (260 + 48 + 600 px, plus the page's 48 px padding), and from 1408 px the page stops growing. The
      // browser test "every image's sizes match the width it is drawn at" checks them at six widths.
      id: "closer",
      label: "Screens",
      body: desktops.length > 0 && (
        <div className="grid gap-x-8 gap-y-group md:grid-cols-2">
          {desktops.map((shot, i) => {
            const wide = i === 0 && desktops.length % 2 === 1;
            return (
              <figure key={shot.src} className={wide ? "md:col-span-2" : undefined}>
                {/* On the project's tint, as on the home page; the phone stays in the corner at every width. */}
                <div className="relative overflow-hidden rounded-[6px] px-[6%] pt-[6%] pb-[9%]" style={{ background: `var(--tint-${project.tint})` }}>
                  <Shot
                    shot={shot}
                    sizes={
                      wide
                        ? "(min-width: 1408px) 911px, (min-width: 956px) 60vw, 80vw"
                        : "(min-width: 1408px) 442px, (min-width: 956px) 30vw, (min-width: 768px) 40vw, 80vw"
                    }
                    className="cover-shot w-full rounded-[6px] shadow-[0_24px_60px_var(--shadow)]"
                  />
                  {shot.phone && (
                    <PhoneInset
                      shot={shot.phone}
                      sizes={
                        wide
                          ? "(min-width: 1408px) 166px, (min-width: 956px) 11vw, 16vw"
                          : "(min-width: 1408px) 80px, (min-width: 956px) 5.5vw, (min-width: 768px) 7vw, 16vw"
                      }
                      className="cover-shot"
                    />
                  )}
                </div>
                <figcaption className="mt-3 text-small text-muted">{shot.caption}</figcaption>
              </figure>
            );
          })}
        </div>
      ),
    },
    {
      // Each phone beside its caption, two across from 640 px, so the row is full (F-8).
      id: "phones",
      label: "On a phone",
      body: (
        <div className="grid gap-x-8 gap-y-group sm:grid-cols-2">
          {phones.map((shot) => (
            <figure key={shot.src} className="flex items-start gap-5">
              <div className="w-[46%] max-w-[240px] shrink-0">
                <Shot
                  shot={shot}
                  sizes="(min-width: 1408px) 231px, (min-width: 956px) 16vw, (min-width: 640px) 20vw, 45vw"
                  className="cover-shot phone-frame w-full"
                />
              </div>
              <figcaption className="pt-2 text-body text-muted">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      ),
    },
  ].filter((section) => section.body);

  return (
    <article className="page-column pt-8">
      {/* Back to this project's entry on the home page, where the reader most likely came from, rather than the top
          of Selected work (audit UX-16; the owner's pick). */}
      <Link href={`/#${project.slug}`} className="inline-flex items-center gap-2 text-body text-muted hover:text-ink">
        <ArrowLeftIcon className="size-5" aria-hidden /> All projects
      </Link>

      <header className="rise mt-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <div className="flex items-center gap-3">
            <h1 className="text-display font-extrabold wdth-125">{project.name}</h1>
            <EditLink {...edit} />
          </div>
          <Labels stack={project.stack} live={Boolean(project.live)} />
        </div>
        <p className="max-w-[38em] text-lead leading-snug text-balance">{project.tagline}</p>
        {/* The proof first, each number over what it counts (docs/specs/portfolio-ideas.md, idea 1). */}
        {project.facts.length > 0 && (
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-4 sm:gap-x-10">
            {/* Keyed by place: two facts may share a label, such as two PHPUnit runs. */}
            {project.facts.map((fact, i) => (
              <div key={i} className="flex flex-col-reverse">
                <dt className="text-small text-muted">{fact.label}</dt>
                <dd className="text-title font-extrabold tabular-nums wdth-125">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <figure className="rise mt-10">
        <Cover
          shot={project.cover}
          tint={project.tint}
          priority
          sizes="(min-width: 1408px) 1000px, 75vw"
          insetSizes="(min-width: 1408px) 215px, 15vw"
        />
        <figcaption className="mt-3 text-small text-muted">{project.cover.caption}</figcaption>
      </figure>

      <div className="mt-group">
        {/* What follows, near the top, in the Section's label-left layout; not sticky, as from 1280 px each section's
            label already stays in view (docs/specs/last-portfolio-ideas.md, idea 2). */}
        <nav aria-labelledby="contents-title" className="flex flex-wrap gap-x-12 gap-y-3 border-t border-line py-row">
          <h2 id="contents-title" className="flex-[1_1_260px] text-small font-semibold tracking-caps uppercase">
            On this page
          </h2>
          <ul className="flex min-w-0 flex-[999_1_600px] flex-wrap gap-x-6 gap-y-2 text-body">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className={textLink}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {sections.map(({ id, label, body }) => (
          <Section key={id} id={id} label={label}>
            {body}
          </Section>
        ))}

        {/* The next case study as its cover, as the home page shows it (F-3). */}
        <Section id="next" label="Next project">
          <Link href={`/projects/${next.slug}`} aria-label={`Next project: ${next.name}`} className="group block">
            <div className="flex items-center gap-3 text-title font-extrabold wdth-125">
              {next.name}
              <ArrowRightIcon className="size-6 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
            </div>
            <div className="mt-6">
              <Cover shot={next.cover} tint={next.tint} />
            </div>
          </Link>
        </Section>
      </div>
    </article>
  );
}
