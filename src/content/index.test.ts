import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { afterEach, mock, test } from "node:test";

import { careerSpan, getExperience, getProjects, getSite, getToolbox, getWork, readProjects, roleInTitle, shotSizes, tintOf, usedIn, written } from "./index.ts";

// The reader's files, faked: paths are relative to content/ (testing rule 6, docs/workflow/WORKFLOW.md section 2).
function fakeContent(files: Record<string, unknown>) {
  const root = path.join(process.cwd(), "content");
  const key = (file: string) => path.relative(root, file).split(path.sep).join("/");
  mock.method(fs, "readFileSync", ((file: string) => {
    const k = key(file);
    if (!(k in files)) throw new Error(`not faked: ${k}`);
    return JSON.stringify(files[k]);
  }) as unknown as typeof fs.readFileSync);
  mock.method(fs, "readdirSync", ((dir: string) =>
    Object.keys(files)
      .filter((k) => path.posix.dirname(k) === key(dir))
      .map((k) => path.posix.basename(k))) as unknown as typeof fs.readdirSync);
}

/** The header of a 2880 x 1800 PNG. */
const png = Buffer.alloc(24);
png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
png.writeUInt32BE(2880, 16);
png.writeUInt32BE(1800, 20);

/** Every screenshot reads as that PNG, without touching the disk. */
function fakeImages() {
  mock.method(fs, "existsSync", (() => true) as unknown as typeof fs.existsSync);
  mock.method(fs, "statSync", (() => ({ mtimeMs: 0 })) as unknown as typeof fs.statSync);
  mock.method(fs, "openSync", (() => 3) as unknown as typeof fs.openSync);
  mock.method(fs, "readSync", ((_fd: number, buffer: Uint8Array) => (buffer.set(png), png.length)) as unknown as typeof fs.readSync);
  mock.method(fs, "closeSync", (() => {}) as unknown as typeof fs.closeSync);
}

afterEach(() => mock.restoreAll());

test("usedIn: a tool counts at any version, but not as part of a longer name", () => {
  const items = [
    { name: "Hoshikopi", stack: ["Next.js 16", "PHPUnit"] },
    { name: "Hoshiask", stack: ["PHP", "Laravel"] },
    { name: "Other", stack: ["Next.jsx"] },
  ];
  assert.deepEqual(usedIn("Next.js", items), ["Hoshikopi"]);
  assert.deepEqual(usedIn("PHP", items), ["Hoshiask"]);
  assert.deepEqual(usedIn("Docker", items), []);
});

test("readProjects: JSON files only, slug from the file name, in order then name order", () => {
  fakeContent({
    "projects/beta.json": { order: 1, name: "Beta" },
    "projects/alpha.json": { order: 1, name: "Alpha" },
    "projects/zed.json": { order: 0, name: "Zed" },
    "projects/notes.txt": "not a project",
  });
  assert.deepEqual(
    readProjects().map((p) => p.slug),
    ["zed", "alpha", "beta"],
  );
});

test("tintOf: a known cover colour is kept; a missing or unknown one falls back to slate", () => {
  assert.equal(tintOf("kopi"), "kopi");
  assert.equal(tintOf(undefined), "slate");
  assert.equal(tintOf(null), "slate");
  assert.equal(tintOf("purple"), "slate");
});

test("written: an optional field counts only when it has words", () => {
  assert.equal(written("I designed and built it."), "I designed and built it.");
  assert.equal(written(""), undefined);
  assert.equal(written("   "), undefined);
  assert.equal(written(null), undefined);
  assert.equal(written(undefined), undefined);
});

test("getExperience: a role added by hand without a link or highlights gets their empty values", () => {
  fakeContent({
    "experience.json": { roles: [{ period: "2026", title: "Developer", org: "Example Org", href: "", summary: "Built things." }] },
  });
  const [role] = getExperience();
  assert.equal(role.href, undefined);
  assert.deepEqual(role.highlights, []);
});

test("a broken content file names itself in the error, whether its JSON or an entry fails", () => {
  // The build fails either way; the name saves looking through every file (T-21, audit DEV-5).
  mock.method(fs, "readFileSync", (() => "{ name: unquoted }") as unknown as typeof fs.readFileSync);
  assert.throws(() => getSite(), /^Error: content\/site\.json: /);
  mock.restoreAll();
  fakeContent({ "work/lost-shot.json": { order: 1, name: "Lost shot", company: "Example Org", summary: "x", shots: [{ image: "/shots/none/missing.png", alt: "a", caption: "c" }] } });
  assert.throws(() => getWork(), /^Error: content\/work\/lost-shot\.json: /);
});

test("careerSpan: the earliest year to the latest, or to Now, whatever order the roles are in", () => {
  // A new role left at the bottom of the editor's list gave "2027 - Now" (T-21, audit SYNC-5).
  assert.equal(careerSpan(["Nov 2025 - Now", "Feb - May 2025", "May - Aug 2022"]), "2022 - Now");
  assert.equal(careerSpan(["May - Aug 2022", "Feb - May 2025", "Jan 2027 - Now"]), "2022 - Now");
  assert.equal(careerSpan(["Feb - May 2025", "May - Aug 2022"]), "2022 - 2025");
  assert.equal(careerSpan(["2019 \u2013 2021"]), "2019 - 2021");
  // A note with a hyphen is not an end: "Jun - Aug 2021 (co-op)" once gave "2021 - op)".
  assert.equal(careerSpan(["2024 - 2025", "Jun - Aug 2021 (co-op)"]), "2021 - 2025");
  assert.equal(careerSpan(["Feb - May 2025 (part-time)", "Nov 2025 - Present"]), "2025 - Present");
  assert.equal(careerSpan([]), undefined);
});

test("an entry written by hand without its lists reads them as empty, as the editor does", () => {
  // Keystatic reads a missing list as [], so check:content passes such a file; the site must not crash on it (T-21).
  fakeImages();
  const screen = { image: "/shots/bare/image.png", alt: "a", caption: "c" };
  fakeContent({
    "projects/bare.json": { order: 1, name: "Bare", tagline: "t", summary: "s", code: "https://example.org", cover: screen, phone: screen, architecture: [{ label: "Tier", highlight: false }] },
    "work/bare.json": { order: 1, name: "Bare", company: "Example Org", summary: "s" },
    "experience.json": {},
    "toolbox.json": { groups: [{ name: "Group" }] },
  });
  const [project] = getProjects();
  assert.deepEqual(
    [project.stack, project.gallery, project.features, project.facts, project.build, project.architecture[0].nodes],
    [[], [], [], [], [], []],
  );
  const [work] = getWork();
  assert.deepEqual([work.stack, work.shots], [[], []]);
  assert.deepEqual(getExperience(), []);
  assert.deepEqual(getToolbox(), [{ group: "Group", tools: [] }]);
});

test("a screenshot missing from the function takes the size the build read; one on disk is read from its file", (t) => {
  // Vercel's functions have no public/shots (T-42), and a link-preview bot's request renders the page again there.
  fakeImages();
  mock.method(fs, "existsSync", ((file: string) => !file.includes("gone")) as unknown as typeof fs.existsSync);
  process.env.SHOT_SIZES = JSON.stringify({ "/shots/gone/image.png": [1120, 700], "/shots/here/image.png": [1, 1] });
  t.after(() => delete process.env.SHOT_SIZES);
  fakeContent({
    "work/gone.json": { order: 1, name: "Gone", company: "Example Org", summary: "s", shots: [{ image: "/shots/gone/image.png", alt: "a", caption: "c" }] },
    "work/here.json": { order: 2, name: "Here", company: "Example Org", summary: "s", shots: [{ image: "/shots/here/image.png", alt: "a", caption: "c" }] },
  });
  assert.deepEqual(
    getWork().map((work) => work.shots[0].size),
    [
      [1120, 700],
      [2880, 1800],
    ],
  );
});

test("shotSizes: every file under public/shots by its address, whatever its format, without folders or a file it cannot read", () => {
  // An unreadable file must not stop the build or `npm run dev`: next.config.ts runs this as it loads (T-42).
  fakeImages();
  const shots = path.join(process.cwd(), "public", "shots");
  const entry = (dir: string, name: string, file = true) => ({ name, parentPath: path.join(shots, dir), isFile: () => file });
  mock.method(fs, "readdirSync", (() => [entry("", "a", false), entry("a", "image.png"), entry("a", "phone.svg"), entry("a", "broken.png")]) as unknown as typeof fs.readdirSync);
  // Each file's first bytes, by the descriptor openSync gives it: the PNG, an SVG, and nothing for the broken file.
  const heads = [png, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1688"></svg>'), Buffer.alloc(0)];
  mock.method(fs, "openSync", ((file: string) => (file.endsWith(".svg") ? 1 : file.includes("broken") ? 2 : 0)) as unknown as typeof fs.openSync);
  mock.method(fs, "readSync", ((fd: number, buffer: Uint8Array) => (buffer.set(heads[fd]), heads[fd].length)) as unknown as typeof fs.readSync);
  mock.method(fs, "readFileSync", (() => Buffer.alloc(0)) as unknown as typeof fs.readFileSync);
  assert.deepEqual(shotSizes(), { "/shots/a/image.png": [2880, 1800], "/shots/a/phone.svg": [780, 1688] });
});

test("the role reads mid-title with a plain first word lowercased and every other capital kept", () => {
  // The title is "<name>, <role>": lowercasing the whole role turned "at iOne" into "at ione" (audit SYNC-6).
  assert.equal(roleInTitle("Software developer"), "software developer");
  assert.equal(roleInTitle("Software developer at iOne"), "software developer at iOne");
  assert.equal(roleInTitle("QA engineer"), "QA engineer");
  assert.equal(roleInTitle("iOS developer"), "iOS developer");
  // The known limit, noted at roleInTitle: a proper noun with one capital as the first word.
  assert.equal(roleInTitle("React developer"), "react developer");
});
