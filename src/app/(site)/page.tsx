import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BuildingsIcon,
  LockSimpleIcon,
  StarIcon,
  TestTubeIcon,
} from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";

import { EditLink } from "@/components/edit-link";
import { Gallery } from "@/components/gallery";
import { LinkButton, StackList } from "@/components/link-button";
import {
  getExperience,
  getProjects,
  getSite,
  getToolbox,
  getWork,
  usedIn,
  type Project,
  type Role,
  type Tool,
  type WorkItem,
} from "@/content";

// A link inside a line of reading text: italic, underlined in the star's gold.
const starLink = "text-ink italic underline decoration-star decoration-2 underline-offset-[5px] transition-colors hover:text-star";

// A project's desktop screens, cover first.
const screens = (project: Project) => [project.cover, ...project.gallery.filter((shot) => shot.kind === "desktop")];

export default function Home() {
  const site = getSite();
  const roles = getExperience();
  const projects = getProjects();
  const work = getWork();

  return (
    <>
      <Hero site={site} projects={projects} />
      <Story>
        <Experience roles={roles} />
        <Projects intro={site.projectsIntro} projects={projects} work={work} />
        <Toolbox groups={getToolbox()} items={[...projects, ...work]} />
      </Story>
    </>
  );
}

// Keeps the text legible where it crosses the moon (on narrow screens): a tight dark edge, then a soft dark
// glow. With the moon dimmed to 60%, the text measured at least 6.5:1 on screenshots at 375 and 768 px.
const overMoon = "[text-shadow:0_0_2px_rgb(20_27_46/0.9),0_0_12px_rgb(20_27_46/0.8),0_2px_28px_rgb(20_27_46/0.85)]";

/**
 * The opening: the role, one headline (thin, then heavy and wide) and a line that links the case studies,
 * over NASA's moon (public domain, credited in the footer). `.band` keeps it, and the header above, in the
 * Night palette in both themes (globals.css).
 */
function Hero({ site, projects }: { site: ReturnType<typeof getSite>; projects: Project[] }) {
  const rise = (i: number) => ({ "--i": i }) as CSSProperties;
  return (
    <section className="band relative overflow-hidden">
      <Image
        src="/moon.webp"
        alt=""
        width={1200}
        height={1200}
        preload
        sizes="(min-width: 1520px) 720px, 48vw"
        className="pointer-events-none absolute top-[clamp(8px,2vw,32px)] right-[clamp(-260px,-10vw,-60px)] w-[clamp(200px,48vw,720px)] opacity-85 brightness-[.6] lg:brightness-[.75]"
      />
      <div
        className={`relative mx-auto flex max-w-page flex-col gap-7 px-4 pt-[clamp(72px,9vw,140px)] pb-[clamp(80px,9vw,140px)] sm:px-6 lg:px-8 ${overMoon}`}
      >
        <div className="rise flex items-center gap-3" style={rise(0)}>
          <p className="text-sm tracking-[0.08em] text-muted uppercase">
            {site.role}, {site.location}
          </p>
          <EditLink path="singleton/site" label="Edit site details: name, role, links and intro lines" />
        </div>
        <h1
          className="rise max-w-[9.8em] text-[clamp(42px,5.8vw,88px)] leading-[1.02] font-[250] tracking-[-0.01em] text-balance"
          style={rise(1)}
        >
          {site.headline} <span className="font-black tracking-[-0.005em] wdth-151">{site.headlineEmphasis}</span>
        </h1>
        <p className="rise max-w-[31em] font-serif text-[clamp(18px,1.5vw,21px)] leading-[1.55] text-muted" style={rise(2)}>
          {site.heroLine} On my own:{" "}
          {projects.map((project, i) => (
            <Fragment key={project.slug}>
              <Link href={`/projects/${project.slug}`} className={starLink}>
                {project.name}
              </Link>
              {i === projects.length - 1 ? "." : i === projects.length - 2 ? " and " : ", "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}

/** A section heading; `edit` adds the editor's pencil beside it (only the signed-in owner sees it). */
function SectionTitle({ id, children, edit }: { id: string; children: string; edit: { path: string; label: string } }) {
  return (
    <div className="flex items-center gap-3">
      <h2 id={id} className="text-3xl font-semibold tracking-tight md:text-4xl">
        {children}
      </h2>
      <EditLink {...edit} />
    </div>
  );
}

/** Everything under the carousel, full width. The header nav's star marks the section in view. */
function Story({ children }: { children: ReactNode }) {
  return (
    // scroll-mt-28 on links and buttons: keyboard focus never lands hidden under the sticky header.
    <div className="mx-auto max-w-page px-4 pt-24 sm:px-6 md:pt-28 lg:px-8 [&_:is(a,button)]:scroll-mt-28">
      {children}
    </div>
  );
}

function Experience({ roles }: { roles: Role[] }) {
  return (
    <section id="experience" aria-labelledby="experience-title" className="scroll-mt-20">
      <SectionTitle id="experience-title" edit={{ path: "singleton/experience", label: "Edit experience" }}>
        Experience
      </SectionTitle>
      {/* Pointing at one linked entry dims the others a little on wide screens (90% keeps muted text above 4.5:1).
          isolate keeps each card layer inside the list. */}
      <ol className="group/list isolate mt-10 space-y-10 lg:space-y-4">
        {roles.map((role) => {
          const external = role.href?.startsWith("http");
          const Arrow = external ? ArrowUpRightIcon : ArrowRightIcon;
          return (
            <li
              key={`${role.org} ${role.period}`}
              data-linked={role.href ? "" : undefined}
              className="group relative grid gap-3 transition-opacity duration-150 sm:grid-cols-[8rem_1fr] sm:gap-8 lg:py-4 lg:group-has-[li[data-linked]:focus-within]/list:opacity-90 lg:group-has-[li[data-linked]:hover]/list:opacity-90 lg:focus-within:opacity-100! lg:hover:opacity-100!"
            >
              {/* Linked entries only: the card grows outward from the text, so the text stays aligned. */}
              {role.href && (
                <div
                  aria-hidden
                  className="absolute -inset-x-6 inset-y-0 -z-10 hidden rounded-xl border border-transparent transition-colors duration-150 motion-reduce:transition-none lg:block lg:group-focus-within:border-line lg:group-focus-within:bg-surface lg:group-hover:border-line lg:group-hover:bg-surface"
                />
              )}
              <p className="pt-1 text-xs tabular-nums text-muted">{role.period}</p>
              <div>
                <h3 className="font-semibold">
                  {role.href ? (
                    <a
                      href={role.href}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="inline-flex items-baseline gap-1.5 transition-colors after:absolute after:inset-0 group-hover:text-star-ink lg:after:-inset-x-6"
                    >
                      {role.title}, {role.org}
                      <Arrow
                        className="size-3.5 self-center transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        aria-hidden
                      />
                    </a>
                  ) : (
                    `${role.title}, ${role.org}`
                  )}
                </h3>
                <p className="mt-2 max-w-[62ch] leading-relaxed text-muted">{role.summary}</p>
                {role.highlights && (
                  <ul className="mt-3 max-w-[62ch] list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-muted marker:text-muted">
                    {role.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-4">
                  <StackList items={role.stack} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>

    </section>
  );
}

function Projects({ intro, projects, work }: { intro: string; projects: Project[]; work: WorkItem[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 pt-24 md:pt-32">
      <SectionTitle id="projects-title" edit={{ path: "collection/projects", label: "Edit or add personal projects" }}>
        Projects
      </SectionTitle>
      <p className="mt-3 max-w-[72ch] text-muted">{intro}</p>
      <div className="mt-12 space-y-24">
        {work.map((item) => (
          <CompanyShowcase key={item.slug} item={item} />
        ))}
        {projects.map((project) => (
          <ProjectShowcase key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}

/** Says whose project it is: a clear badge above the name. */
function Kind({ icon, children }: { icon: "star" | "company"; children: string }) {
  const Icon = icon === "star" ? StarIcon : BuildingsIcon;
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-base font-medium text-ink">
      <Icon weight="fill" className="size-4 text-star" aria-hidden />
      {children}
    </p>
  );
}

/** One project's own showcase: its screens (phone in the corner) beside what it does, how it is built, and the links. */
function ProjectShowcase({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      aria-labelledby={`${project.slug}-title`}
      className="grid scroll-mt-20 gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-7">
        <Gallery
          shots={screens(project)}
          label={`${project.name} case study`}
          href={`/projects/${project.slug}`}
          sizes="(min-width: 1024px) 780px, 100vw"
          phones
        />
      </div>
      <div className="lg:col-span-5">
        <Kind icon="star">Personal project</Kind>
        <div className="mt-4 flex items-center gap-3">
          <h3 id={`${project.slug}-title`} className="text-3xl font-semibold tracking-tight">
            {project.name}
          </h3>
          <EditLink path={`collection/projects/item/${project.slug}`} label={`Edit ${project.name}`} />
        </div>
        <p className="mt-2 text-lg text-muted">{project.tagline}</p>
        {/* The general idea only; features and how it is built are on the case study. */}
        <p className="mt-5 leading-relaxed text-muted">{project.summary}</p>
        <div className="mt-6">
          <StackList items={project.stack} />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <LinkButton href={`/projects/${project.slug}`}>
            Case study <ArrowRightIcon className="size-4" aria-hidden />
          </LinkButton>
          {project.live && (
            <LinkButton href={project.live} variant="secondary">
              Live site <ArrowUpRightIcon className="size-4" aria-hidden />
            </LinkButton>
          )}
          <LinkButton href={project.code} variant="secondary">
            Code <ArrowUpRightIcon className="size-4" aria-hidden />
          </LinkButton>
        </div>
      </div>
    </article>
  );
}

/** A project built at iOne Resources: the code is the company's, so only a live site is linked. */
function CompanyShowcase({ item }: { item: WorkItem }) {
  return (
    <article
      id={item.slug}
      aria-labelledby={`${item.slug}-title`}
      className="grid scroll-mt-20 gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-7">
        {item.shots.length > 0 ? (
          <Gallery shots={item.shots} label={item.name} sizes="(min-width: 1024px) 780px, 100vw" />
        ) : (
          <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 rounded-xl border border-line bg-surface p-6 text-center">
            <LockSimpleIcon className="size-6 text-star" aria-hidden />
            <p className="max-w-[36ch] text-sm text-muted">Screens from this one stay with the company</p>
          </div>
        )}
      </div>
      <div className="lg:col-span-5">
        <Kind icon="company">{`Company work at ${item.company}`}</Kind>
        <div className="mt-4 flex items-center gap-3">
          <h3 id={`${item.slug}-title`} className="text-3xl font-semibold tracking-tight">
            {item.name}
          </h3>
          <EditLink path={`collection/work/item/${item.slug}`} label={`Edit ${item.name}`} />
        </div>
        <p className="mt-5 leading-relaxed text-muted">{item.summary}</p>
        <p className="mt-2 text-sm text-muted">
          The code belongs to {item.company}, so {item.live ? "only the live site is linked" : "there are no links"}.
        </p>
        <div className="mt-5">
          <StackList items={item.stack} />
        </div>
        {item.live && (
          <div className="mt-7">
            <LinkButton href={item.live}>
              Live site <ArrowUpRightIcon className="size-4" aria-hidden />
            </LinkButton>
          </div>
        )}
      </div>
    </article>
  );
}

function Toolbox({ groups, items }: { groups: { group: string; tools: Tool[] }[]; items: { name: string; stack: string[] }[] }) {
  return (
    <section id="toolbox" aria-labelledby="toolbox-title" className="scroll-mt-20 pt-24 md:pt-32">
      <SectionTitle id="toolbox-title" edit={{ path: "singleton/toolbox", label: "Edit the toolbox" }}>
        Toolbox
      </SectionTitle>
      <p className="mt-3 max-w-[60ch] text-muted">What I build with, and where each tool is used.</p>
      <div className="mt-10 grid gap-10 sm:grid-cols-3 lg:gap-14">
        {groups.map(({ group, tools }) => (
          <div key={group}>
            <h3 className="text-sm text-muted">{group}</h3>
            <ul className="mt-5 space-y-5">
              {tools.map((tool) => (
                <li key={tool.name} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface">
                    {tool.logo ? (
                      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
                        <path d={tool.logo} />
                      </svg>
                    ) : (
                      // Tools without a Simple Icons logo, such as the test runners.
                      <TestTubeIcon className="size-5" aria-hidden />
                    )}
                  </span>
                  <span>
                    <span className="block font-medium">{tool.name}</span>
                    <span className="block text-sm text-muted">{usedIn(tool.name, items).join(", ")}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
