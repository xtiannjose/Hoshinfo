import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Architecture } from "@/components/architecture";
import { Cover } from "@/components/cover";
import { EditLink } from "@/components/edit-link";
import { LinkButton, StackList } from "@/components/link-button";
import { PhoneInset, Shot } from "@/components/shot";
import { getProject, getProjects, readProjects } from "@/content";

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
    openGraph: { type: "article", title: project.name, description: project.tagline, url },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const desktops = project.gallery.filter((shot) => shot.kind === "desktop");
  const phones = [project.phone, ...project.gallery.filter((shot) => shot.kind === "phone")];
  // With their screenshots: the next one ends the page as its cover.
  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length];

  return (
    <article className="mx-auto max-w-page px-4 pt-8 sm:px-6 lg:px-8">
      <Link href="/#work" className="inline-flex items-center gap-2 text-base text-muted hover:text-ink">
        <ArrowLeftIcon className="size-5" aria-hidden /> All projects
      </Link>

      <header className="rise mt-8 max-w-3xl">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl font-extrabold tracking-[-0.01em] wdth-125 md:text-5xl">{project.name}</h1>
          <EditLink path={`collection/projects/item/${project.slug}`} label={`Edit ${project.name}`} />
        </div>
        <p className="mt-4 text-xl leading-snug text-balance">{project.tagline}</p>
        <p className="mt-4 max-w-[62ch] leading-relaxed text-muted">{project.summary}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {project.live && (
            <LinkButton href={project.live}>
              Live site <ArrowUpRightIcon className="size-4" aria-hidden />
            </LinkButton>
          )}
          <LinkButton href={project.code} variant={project.live ? "secondary" : "primary"}>
            Code <ArrowUpRightIcon className="size-4" aria-hidden />
          </LinkButton>
        </div>
        <div className="mt-6">
          <StackList items={project.stack} />
        </div>
      </header>

      <figure className="rise mt-12">
        <Shot shot={project.cover} sizes="(min-width: 1408px) 1344px, 100vw" preload />
        <figcaption className="mt-3 text-sm text-muted">{project.cover.caption}</figcaption>
      </figure>

      {(project.features.length > 0 || project.build.length > 0) && (
        <div className="mt-20 grid gap-14 lg:grid-cols-[2fr_3fr] lg:gap-16">
          {project.features.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">What it does</h2>
              <ul className="mt-6 space-y-4">
                {project.features.map((feature) => (
                  <li key={feature} className="leading-relaxed text-muted">
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {project.build.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold tracking-tight">How it is built</h2>
              <dl className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                {project.build.map((item) => (
                  <div key={item.title}>
                    <dt className="font-medium">{item.title}</dt>
                    <dd className="mt-2 text-sm leading-relaxed text-muted">{item.body}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      )}

      {project.architecture.length > 0 && (
        <section className="mt-24" aria-labelledby="architecture-title">
          <h2 id="architecture-title" className="text-2xl font-semibold tracking-tight">
            How it fits together
          </h2>
          <Architecture tiers={project.architecture} />
        </section>
      )}

      {desktops.length > 0 && (
        <section className="mt-24">
          <h2 className="text-2xl font-semibold tracking-tight">A closer look</h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
            {desktops.map((shot, i) => (
              <figure key={shot.src} className={i === 0 && desktops.length % 2 === 1 ? "md:col-span-2" : undefined}>
                <div className="relative">
                  <Shot shot={shot} sizes={i === 0 && desktops.length % 2 === 1 ? "(min-width: 1408px) 1344px, 100vw" : "(min-width: 768px) 660px, 100vw"} />
                  {shot.phone && <PhoneInset shot={shot.phone} sizes="(min-width: 768px) 220px, 16vw" />}
                </div>
                <figcaption className="mt-3 text-sm text-muted">{shot.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="mt-24">
        <h2 className="text-2xl font-semibold tracking-tight">On a phone</h2>
        <div className="mt-8 grid grid-cols-2 gap-6 sm:max-w-xl">
          {phones.map((shot) => (
            <figure key={shot.src}>
              <Shot shot={shot} sizes="(min-width: 640px) 280px, 45vw" />
              <figcaption className="mt-3 text-sm text-muted">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* The next case study as its cover, as the home page shows it, with room above the footer (F-3). */}
      <section aria-labelledby="next-title" className="mt-24 mb-[clamp(64px,7vw,104px)] border-t border-line pt-10">
        <h2 id="next-title" className="text-[15px] font-semibold tracking-[0.06em] uppercase">
          Next project
        </h2>
        <Link href={`/projects/${next.slug}`} aria-label={`Next project: ${next.name}`} className="group mt-4 block">
          <div className="flex items-center gap-3 text-[clamp(26px,2.4vw,36px)] leading-[1.05] font-extrabold tracking-[-0.01em] wdth-125">
            {next.name}
            <ArrowRightIcon className="size-6 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
          </div>
          <div className="mt-6">
            <Cover shot={next.cover} tint={next.tint} />
          </div>
        </Link>
      </section>
    </article>
  );
}
