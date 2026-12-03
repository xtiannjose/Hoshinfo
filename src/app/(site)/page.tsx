import { ArrowRightIcon, ArrowUpRightIcon, LockSimpleIcon } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";

import { EditLink } from "@/components/edit-link";
import { PhoneInset, Shot } from "@/components/shot";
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
} from "@/content";

// A link inside a line of reading text: italic, underlined in the star's gold.
const starLink = "text-ink italic underline decoration-star decoration-2 underline-offset-[5px] transition-colors hover:text-star";

export default function Home() {
  const site = getSite();
  const roles = getExperience();
  const projects = getProjects();
  const work = getWork();
  // One group per company, in the order of its first project; the covers' tints follow this order.
  const companies = [...new Set(work.map((item) => item.company))].map((company) => ({
    company,
    items: work.filter((item) => item.company === company),
  }));
  const ordered = companies.flatMap(({ items }) => items);

  return (
    <>
      <Hero site={site} projects={projects} />
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        {/* The old Projects section's anchor, so links to /#projects still land on Selected work. */}
        <div id="projects" />
        <Section id="work" label="Selected work" line={site.projectsIntro} edit={{ path: "collection/projects", label: "Edit or add personal projects" }}>
          <div className="flex flex-col gap-[clamp(64px,7vw,104px)]">
            {companies.map(({ company, items }) => (
              <Group key={company} name={`At ${company}`}>
                {items.map((item) => (
                  <Entry
                    key={item.slug}
                    tint={ordered.indexOf(item)}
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
            ))}
            {projects.length > 0 && (
              <Group name="My own products">
                {projects.map((project, i) => (
                  <Entry
                    key={project.slug}
                    tint={ordered.length + i}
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
            )}
          </div>
        </Section>
        <Experience roles={roles} />
        <Toolbox groups={getToolbox()} items={[...projects, ...work]} />
      </div>
    </>
  );
}

// Keeps the text legible where it crosses the moon on narrow screens (--over-moon in globals.css). With the
// moon dimmed to 60%, the text measured at least 6.5:1 on screenshots at 375 and 768 px.
const overMoon = "[text-shadow:var(--over-moon)]";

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
        // The moon is the page's largest paint on phones: eager, and fetched ahead of the fonts. A plain
        // preload left it queued behind ~290 KB of fonts (LCP 4.4 s, Lighthouse 0.84 on PR #32); Next 16
        // advises fetchPriority over preload (node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md, line 290).
        loading="eager"
        fetchPriority="high"
        // As the CSS width below: 48vw, never under 200px or over 720px.
        sizes="(min-width: 1520px) 720px, max(200px, 48vw)"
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
          {site.heroLine}
          {projects.length > 0 && " On my own: "}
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

function Experience({ roles }: { roles: Role[] }) {
  // The label's line, e.g. "2022 - Now": the oldest role's first year to the newest role's end, its year or
  // "Now". A period's two ends may be joined by a hyphen or an en dash, with any spacing.
  const since = roles.at(-1)?.period.match(/\d{4}/)?.[0];
  const end = roles[0]?.period.split(/\s*[-\u2013]\s*/).at(-1)?.trim();
  const until = end?.match(/\d{4}/)?.[0] ?? end;
  return (
    <Section
      id="experience"
      label="Experience"
      line={since && until ? `${since} - ${until}` : undefined}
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
              <p className="flex-[0_0_150px] pt-1 text-sm tracking-[0.02em] text-muted tabular-nums">{role.period}</p>
              <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2">
                <h3 className="text-[19px] font-semibold">
                  {role.href ? (
                    // A section of this page (such as one of the iOne projects) or an outside link.
                    <a href={role.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className="transition-colors hover:text-star-ink">
                      {title} <Arrow className="inline size-4" aria-hidden />
                    </a>
                  ) : (
                    title
                  )}
                </h3>
                <p className="max-w-[38em] font-serif text-[17px] leading-relaxed text-muted">{role.summary}</p>
                {role.highlights.length > 0 && (
                  <ul className="mt-1 max-w-[42em] list-disc space-y-1.5 pl-4 font-serif text-[15px] leading-relaxed text-muted">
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
      className="flex flex-wrap gap-x-12 gap-y-6 border-t border-line py-[clamp(56px,6vw,96px)]"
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
        <Link href={href} aria-label={`${name} case study`} className="block transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 motion-reduce:transition-none">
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
  // Five backdrops per theme, --tint-1 to --tint-5 in globals.css, taken in turn.
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[6px]" style={{ background: `var(--tint-${(tint % 5) + 1})` }}>
      {shot ? (
        <>
          <Shot
            shot={shot}
            sizes="(min-width: 1408px) 850px, (min-width: 1024px) 60vw, 80vw"
            className={`absolute top-[9%] rounded-[6px] shadow-[0_24px_60px_var(--shadow)] ${shot.phone ? "left-[6%] w-[74%]" : "left-[9%] w-[82%]"}`}
          />
          {shot.phone && <PhoneInset shot={shot.phone} sizes="(min-width: 1408px) 170px, (min-width: 1024px) 12vw, 16vw" />}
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

function Toolbox({ groups, items }: { groups: { group: string; tools: string[] }[]; items: { name: string; stack: string[] }[] }) {
  return (
    <Section id="toolbox" label="Toolbox" line="What I build with, and where each tool is used." edit={{ path: "singleton/toolbox", label: "Edit the toolbox" }}>
      <div className="flex flex-wrap gap-x-12 gap-y-8">
        {groups.map(({ group, tools }) => (
          <div key={group} className="flex-[1_1_180px]">
            <h3 className="text-[13px] font-medium tracking-[0.06em] text-muted uppercase">{group}</h3>
            <ul className="mt-3.5 space-y-3">
              {tools.map((tool) => {
                const where = usedIn(tool, items);
                return (
                  <li key={tool}>
                    <p className="font-serif text-xl">{tool}</p>
                    {where.length > 0 && <p className="mt-0.5 text-[13px] leading-snug text-muted">{where.join(", ")}</p>}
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
