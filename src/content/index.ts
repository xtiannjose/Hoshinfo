import fs from "node:fs";
import path from "node:path";

import { imageSize } from "image-size";

/**
 * The site's content, edited at /keystatic (keystatic.config.ts) and stored as JSON under content/.
 * Read with sync file reads, which Next prerenders like module imports; in development every
 * request reads the files again, so a save shows on refresh. Server only.
 *
 * Unknown /projects/<slug> addresses render at request time (Cache Components has no
 * dynamicParams = false), so that path reads only the JSON, which next.config.ts ships with the
 * route, and never a screenshot: header names and slug lookups go through readProjects().
 */

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  kind: "desktop" | "phone";
  /** Pixel size of the file, read from the file itself. */
  size: [number, number];
  /** For a desktop shot: the same page on a phone, if there is one. Its alt is empty: it shows beside the desktop
      screen, whose alt already describes the page, so a screen reader hears it once (audit UX-10). Below 640 px a
      cover shows the phone screen alone, with the desktop shot's alt (PhoneFirst in src/components/shot.tsx). */
  phone?: Shot;
};

/** A cover's backdrop, --tint-<name> in globals.css: each project picks the one nearest its own colours. */
export const TINTS = ["slate", "mint", "kopi", "leaf", "sky"] as const;
export type Tint = (typeof TINTS)[number];

/** The JSON's tint, or slate when it is missing or unknown (an entry added by hand). */
export const tintOf = (value: unknown): Tint => (TINTS.includes(value as Tint) ? (value as Tint) : "slate");

/** An optional text field's words, or undefined when it is missing, null or only spaces (the editor leaves an empty field out; a hand edit may write ""). */
export const written = (value: string | null | undefined) => value?.trim() || undefined;

export type Project = {
  slug: string;
  name: string;
  tint: Tint;
  tagline: string;
  summary: string;
  /** "My role", "The problem" and "Outcome and what I learned": the owner's own words, each absent until written. */
  role?: string;
  problem?: string;
  outcome?: string;
  stack: string[];
  live?: string;
  code: string;
  cover: Shot;
  phone: Shot;
  gallery: Shot[];
  features: string[];
  /** The numbers under the tagline, e.g. 575 Vitest tests, each found in docs/facts/. Empty when none. */
  facts: { value: string; label: string }[];
  /** "Decisions": each choice, with the address of its decision record if it has one, at a fixed commit. */
  build: { title: string; body: string; record?: string }[];
  /** "How it fits together": tiers from top to bottom. Empty when the project has no diagram. */
  architecture: Tier[];
};

/** One row of a project's diagram: who uses it, the app, what it talks to. */
// "What it does" is optional in the editor, which then leaves it out of the JSON (T-21).
export type Tier = { label: string; highlight: boolean; nodes: { name: string; detail?: string; tech?: string }[] };

/** Work done at iOne Resources: the code is the company's, so at most the live site is linked. */
export type WorkItem = {
  /** Anchor of its showcase on the home page. */
  slug: string;
  name: string;
  /** Who it was built for, e.g. iOne Resources. */
  company: string;
  tint: Tint;
  summary: string;
  live?: string;
  stack: string[];
  /** Empty when the screens cannot be shown. */
  shots: Shot[];
};

export type Role = {
  /** Shown in the date column, e.g. "Nov 2025 - Now". */
  period: string;
  title: string;
  org: string;
  /** Where the entry leads, if anywhere: a section of this page or an outside link. */
  href?: string;
  summary: string;
  highlights: string[];
};

// The JSON as Keystatic writes it. Optional fields can be missing, null or "", and a list can be missing.
type RawScreen = { kind?: "desktop" | "phone"; image: string; alt: string; caption: string; phone?: string | null };
type RawProject = Omit<
  Project,
  "slug" | "tint" | "role" | "problem" | "outcome" | "live" | "cover" | "phone" | "gallery" | "architecture" | "stack" | "features" | "facts" | "build"
> & {
  role?: string | null;
  problem?: string | null;
  outcome?: string | null;
  tint?: string | null;
  architecture?: (Omit<Tier, "nodes"> & { nodes?: Tier["nodes"] })[];
  slug: string;
  order: number;
  live?: string | null;
  cover: RawScreen;
  phone: RawScreen;
  gallery?: RawScreen[];
  stack?: string[];
  features?: string[];
  facts?: Project["facts"];
  build?: Project["build"];
};
type RawWork = Omit<WorkItem, "slug" | "tint" | "live" | "shots" | "stack"> & {
  slug: string;
  order: number;
  tint?: string | null;
  live?: string | null;
  shots?: RawScreen[];
  stack?: string[];
};

const root = path.join(process.cwd(), "content");

/** Runs make(), and names the content file in any error it throws, so a broken file is found at once (T-21). */
function named<T>(file: string, make: () => T): T {
  try {
    return make();
  } catch (e) {
    throw new Error(`content/${file}: ${(e as Error).message}`, { cause: e });
  }
}

const read = <T>(file: string): T => named(file, () => JSON.parse(fs.readFileSync(path.join(root, file), "utf8")));

/** Every entry of a collection folder, slug from the file name, in `order` then name order. */
function entries<T extends { order: number; name: string }>(dir: string): (T & { slug: string })[] {
  return fs
    .readdirSync(path.join(root, dir))
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ ...read<T>(`${dir}/${file}`), slug: file.slice(0, -".json".length) }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

// Sizes by file, so a page that shows a screenshot several times reads its header once.
const sizes = new Map<string, [number, number]>();

/** Width and height of a file under public/. The first 64 kB hold them for PNG, WebP and most JPEGs. */
function sizeOf(src: string): [number, number] {
  const file = path.join(process.cwd(), "public", src);
  // Vercel's functions have no public/shots (next.config.ts, T-42), and a page renders there again for a link-preview
  // bot, so it takes the size the build read. Wherever the file is (the build, development), the file wins.
  if (!fs.existsSync(file)) {
    const built = (JSON.parse(process.env.SHOT_SIZES ?? "{}") as Record<string, [number, number]>)[src];
    if (built) return built;
  }
  const key = `${file}:${fs.statSync(file).mtimeMs}`;
  let size = sizes.get(key);
  if (!size) {
    const fd = fs.openSync(file, "r");
    const head = new Uint8Array(65536);
    const bytes = fs.readSync(fd, head, 0, head.length, 0);
    fs.closeSync(fd);
    let dims;
    try {
      dims = imageSize(head.subarray(0, bytes));
    } catch {
      dims = imageSize(fs.readFileSync(file)); // a JPEG with a long header
    }
    if (!dims.width || !dims.height) throw new Error(`Cannot read the size of ${src}`);
    size = [dims.width, dims.height];
    sizes.set(key, size);
  }
  return size;
}

/**
 * Every screenshot's size by its address, which next.config.ts reads during the build into SHOT_SIZES (T-42). Any
 * format the editor uploads counts. A file whose size cannot be read is left out, so it never stops the build or
 * `npm run dev`; a page that shows it still fails on it, naming its content file.
 */
export function shotSizes(): Record<string, [number, number]> {
  const pub = path.join(process.cwd(), "public");
  if (!fs.existsSync(path.join(pub, "shots"))) return {};
  return Object.fromEntries(
    fs
      .readdirSync(path.join(pub, "shots"), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .flatMap((entry) => {
        const src = `/${path.relative(pub, path.join(entry.parentPath, entry.name)).split(path.sep).join("/")}`;
        try {
          return [[src, sizeOf(src)]];
        } catch {
          return [];
        }
      }),
  );
}

function shot(raw: RawScreen, kind: Shot["kind"] = raw.kind ?? "desktop"): Shot {
  return {
    src: raw.image,
    alt: raw.alt,
    caption: raw.caption,
    kind,
    size: sizeOf(raw.image),
    ...(raw.phone && {
      phone: { src: raw.phone, alt: "", caption: raw.caption, kind: "phone" as const, size: sizeOf(raw.phone) },
    }),
  };
}

export const getSite = () =>
  read<{
    brand: string;
    name: string;
    role: string;
    location: string;
    headline: string;
    headlineEmphasis: string;
    description: string;
    projectsIntro: string;
    email: string;
    github: string;
    linkedin: string;
    url: string;
  }>("site.json");

// The role as it reads after "<name>, " in the home page's title: only a plain first word ("Software") is lowercased, so a
// name later in the role ("at iOne") or an acronym ("QA", "iOS") keeps its capitals (audit SYNC-6).
// ponytail: a role that starts with a proper noun of one capital ("React developer") still reads lowercased; the owner
// chose this over the role as written (2026-12-07). Upgrade path: a title field of its own in the editor.
export const roleInTitle = (role: string) => role.replace(/^[A-Z][a-z]*\b/, (word) => word.toLowerCase());

// A list can be missing from an entry written by hand; Keystatic reads it as [], so the site does too (T-21).

export const getExperience = (): Role[] =>
  // Optional fields can be missing in the JSON (an entry added by hand), so they get their empty values here.
  named("experience.json", () =>
    (read<{ roles?: Role[] }>("experience.json").roles ?? []).map((role) => ({ ...role, href: role.href || undefined, highlights: role.highlights ?? [] })),
  );

/** Projects without their screenshots: names and links, cheap to read. */
export const readProjects = () => entries<RawProject>("projects");

function project(raw: RawProject & { slug: string }): Project {
  return {
    slug: raw.slug,
    name: raw.name,
    tint: tintOf(raw.tint),
    tagline: raw.tagline,
    summary: raw.summary,
    role: written(raw.role),
    problem: written(raw.problem),
    outcome: written(raw.outcome),
    stack: raw.stack ?? [],
    live: raw.live || undefined,
    code: raw.code,
    cover: shot(raw.cover, "desktop"),
    phone: shot(raw.phone, "phone"),
    gallery: (raw.gallery ?? []).map((s) => shot(s)),
    features: raw.features ?? [],
    facts: raw.facts ?? [],
    build: raw.build ?? [],
    architecture: (raw.architecture ?? []).map((tier) => ({ ...tier, nodes: tier.nodes ?? [] })),
  };
}

const namedProject = (raw: RawProject & { slug: string }) => named(`projects/${raw.slug}.json`, () => project(raw));

export const getProjects = (): Project[] => readProjects().map(namedProject);

export function getProject(slug: string): Project | undefined {
  const raw = readProjects().find((p) => p.slug === slug);
  return raw && namedProject(raw);
}

export const getWork = (): WorkItem[] =>
  entries<RawWork>("work").map((w) =>
    named(`work/${w.slug}.json`, () => ({
      slug: w.slug,
      name: w.name,
      company: w.company,
      tint: tintOf(w.tint),
      summary: w.summary,
      live: w.live || undefined,
      stack: w.stack ?? [],
      shots: (w.shots ?? []).map((s) => shot(s, "desktop")),
    })),
  );

export const getToolbox = (): { group: string; tools: string[] }[] =>
  named("toolbox.json", () =>
    (read<{ groups?: { name: string; tools?: { name: string }[] }[] }>("toolbox.json").groups ?? []).map((g) => ({
      group: g.name,
      tools: (g.tools ?? []).map((t) => t.name),
    })),
  );

/** Names of the projects and work whose stack lists this tool, at any version ("Next.js 16" counts, "PHPUnit" is not "PHP"). */
export const usedIn = (tool: string, items: { name: string; stack: string[] }[]) =>
  items.filter((item) => item.stack.some((entry) => entry === tool || entry.startsWith(`${tool} `))).map((item) => item.name);

/**
 * Experience's line, e.g. "2022 - Now": the earliest year in any period to the latest, or to "Now" (or "Present")
 * when a role ends so, whatever order the roles are in; the editor does not keep them in order (T-21). A period's
 * two ends may be joined by a hyphen or an en dash, with any spacing; a hyphen inside a note such as "(co-op)" is not an end.
 */
export function careerSpan(periods: string[]): string | undefined {
  const years = periods.flatMap((period) => period.match(/\d{4}/g) ?? []).map(Number);
  const ongoing = periods.map((period) => period.split(/\s*[-\u2013]\s*/).at(-1)?.trim()).find((end) => end && /^(now|present)$/i.test(end));
  return years.length ? `${Math.min(...years)} - ${ongoing ?? Math.max(...years)}` : undefined;
}
