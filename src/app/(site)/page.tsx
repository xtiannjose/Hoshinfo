import { ArrowRightIcon, ArrowUpRightIcon, LockSimpleIcon, TestTubeIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";

import { EditLink } from "@/components/edit-link";
import { StackList } from "@/components/link-button";
import { Shot } from "@/components/shot";
import {
  getExperience,
  getProjects,
  getSite,
  getToolbox,
  getWork,
  usedIn,
  type Project,
  type Role,
  type Shot as ShotData,
  type Tool,
} from "@/content";

// A link inside a line of reading text: italic, underlined in the star's gold.
const starLink = "text-ink italic underline decoration-star decoration-2 underline-offset-[5px] transition-colors hover:text-star";

export default function Home() {
  const site = getSite();
  const roles = getExperience();
  const projects = getProjects();
  const work = getWork();

  return (
    <>
      <Hero site={site} projects={projects} />
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        <Section id="work" label="Selected work" line={site.projectsIntro} edit={{ path: "collection/projects", label: "Edit or add personal projects" }}>
          <div className="flex flex-col gap-[clamp(64px,7vw,104px)]">
            <Group name={`At ${work[0]?.company ?? "work"}`}>
              {work.map((item, i) => (
                <Entry
                  key={item.slug}
                  tint={i}
                  slug={item.slug}
                  name={item.name}
                  edit={`collection/work/item/${item.slug}`}
                  chips={[item.company, item.stack[0], item.live && "Live"]}
                  line={item.summary}
                  shot={item.shots[0]}
                  live={item.live}
                />
              ))}
            </Group>
            <Group name="My own products">
              {projects.map((project, i) => (
                <Entry
                  key={project.slug}
                  tint={work.length + i}
                  slug={project.slug}
                  name={project.name}
                  edit={`collection/projects/item/${project.slug}`}
                  chips={["Personal", project.stack[0], project.live && "Live"]}
                  line={project.tagline}
                  shot={project.cover}
                  live={project.live}
                  href={`/projects/${project.slug}`}
                />
              ))}
            </Group>
          </div>
        </Section>
        <Experience roles={roles} />
        <Toolbox groups={getToolbox()} items={[...projects, ...work]} />
      </div>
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

/** A section of the home page: its label on the left and its content on the right, one column on a phone. */
function Section({
  id,
  label,
  line,
  edit,
  children,
}: {
  id: string;
  label: string;
  line?: string;
  edit: { path: string; label: string };
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex flex-wrap gap-x-12 gap-y-6 border-t border-line py-[clamp(56px,6vw,96px)] first:border-t-0"
    >
      <div className="flex flex-[1_1_260px] flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <h2 id={`${id}-title`} className="text-[15px] font-semibold tracking-[0.06em] uppercase">
            {label}
          </h2>
          <EditLink {...edit} />
        </div>
        {line && <p className="max-w-[24em] font-serif text-base leading-relaxed text-muted">{line}</p>}
      </div>
      <div className="min-w-0 flex-[999_1_600px]">{children}</div>
    </section>
  );
}

function Group({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[clamp(56px,6vw,88px)]">
      <h3 className="-mb-6 border-b border-line pb-3.5 font-serif text-lg text-muted italic">{name}</h3>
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
  chips,
  line,
  shot,
  live,
  href,
}: {
  /** Its place down the page, which picks the cover's backdrop. */
  tint: number;
  slug: string;
  name: string;
  edit: string;
  chips: (string | undefined)[];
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
          <h4 id={`${slug}-title`} className="text-[clamp(26px,2.4vw,36px)] leading-[1.05] font-extrabold tracking-[-0.01em] wdth-125">
            {name}
          </h4>
          <EditLink path={edit} label={`Edit ${name}`} />
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {chips.filter(Boolean).map((chip) => (
            <li key={chip} className="rounded-[3px] bg-ink px-[7px] pt-[5px] pb-1 text-xs leading-none font-medium tracking-[0.03em] text-bg">
              {chip}
            </li>
          ))}
        </ul>
      </div>
      {href ? (
        <Link href={href} aria-label={`${name} case study`} className="block transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none">
          {cover}
        </Link>
      ) : (
        cover
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="max-w-[38em] font-serif text-[17px] leading-[1.55] text-muted">{line}</p>
        <p className="flex gap-5 text-[15px] whitespace-nowrap">
          {href && (
            <Link href={href} className="font-semibold underline decoration-star decoration-2 underline-offset-[5px]">
              Case study <ArrowRightIcon className="inline size-3.5" aria-hidden />
            </Link>
          )}
          {live && (
            <a href={live} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-ink">
              Live <ArrowUpRightIcon className="inline size-3.5" aria-hidden />
            </a>
          )}
          {!href && <span className="text-muted">Company code, kept private</span>}
        </p>
      </div>
    </article>
  );
}

/** A 16:10 tinted backdrop with the desktop screen inset and, when there is one, the phone screen over its corner. */
function Cover({ shot, tint }: { shot?: ShotData; tint: number }) {
  const shadow = "shadow-[0_24px_60px_var(--shadow)]";
  // Five backdrops per theme, --tint-1 to --tint-5 in globals.css, taken in turn.
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[6px]" style={{ background: `var(--tint-${(tint % 5) + 1})` }}>
      {shot ? (
        <>
          <Shot
            shot={shot}
            sizes="(min-width: 1408px) 850px, (min-width: 1024px) 60vw, 80vw"
            className={`absolute top-[9%] rounded-[6px] ${shadow} ${shot.phone ? "left-[6%] w-[74%]" : "left-[9%] w-[82%]"}`}
          />
          {shot.phone && (
            <Shot
              shot={shot.phone}
              sizes="(min-width: 1408px) 170px, (min-width: 1024px) 12vw, 16vw"
              className={`absolute right-[6%] bottom-[7%] w-[16%] rounded-[14px] border-3 border-[#0d0d0f] ${shadow}`}
            />
          )}
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <LockSimpleIcon className="size-6" aria-hidden />
          <p className="max-w-[36ch] text-sm">Screens from this one stay with the company</p>
        </div>
      )}
    </div>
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
