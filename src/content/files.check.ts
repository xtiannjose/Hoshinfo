import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

import { createReader } from "@keystatic/core/reader";
import { imageSize } from "image-size";

import config from "../../keystatic.config.ts";

/**
 * `npm run check:content`, part of the check command: the real files in content/, read on purpose, so a hand
 * edit or a local editor save that the site cannot use fails in seconds instead of in CI (T-21,
 * docs/CONTEXT.md section 9). Not a unit test, so testing rule 6 (fake the file system) does not apply.
 */

test("every entry passes the editor's own rules: https links, addresses, no blank text, the tagline's length", async () => {
  // Keystatic's reader validates each field as the editor does (keystatic.config.ts), and names the entry and field.
  const reader = createReader(process.cwd(), config);
  const errors: string[] = [];
  const check = (read: Promise<unknown>, where?: string) =>
    read.catch((e: Error) => errors.push(where ? `${where}: ${e.message}` : e.message));
  for (const collection of ["projects", "work"] as const) {
    for (const slug of await reader.collections[collection].list()) {
      // Named here too: Keystatic parses the JSON before it knows the entry, so a syntax error names nothing.
      await check(reader.collections[collection].readOrThrow(slug), `content/${collection}/${slug}.json`);
    }
  }
  for (const singleton of ["site", "experience", "toolbox"] as const) await check(reader.singletons[singleton].readOrThrow(), `content/${singleton}.json`);
  assert.deepEqual(errors, []);
});

// ponytail: the iOne Helpdesk shot is 1120 × 700 until the owner recaptures it (T-25); the check fails once it fits, so this goes then.
const knownOff = new Set(["/shots/ione-helpdesk/shots/0/image.png"]);

test("every screenshot exists and has the size docs/CONTEXT.md section 8 asks for", () => {
  type Screen = { kind?: string; image: string; phone?: string | null };
  const read = (file: string) => {
    try {
      return JSON.parse(fs.readFileSync(path.join("content", file), "utf8"));
    } catch (e) {
      throw new Error(`content/${file}: ${(e as Error).message}`, { cause: e });
    }
  };
  const files = (dir: string) => fs.readdirSync(path.join("content", dir)).filter((f) => f.endsWith(".json")).map((f) => `${dir}/${f}`);
  const shots: { file: string; src: string; kind: string }[] = [];
  const add = (file: string, screen: Screen | undefined, kind = screen?.kind ?? "desktop") => {
    if (!screen) return;
    shots.push({ file, src: screen.image, kind });
    if (screen.phone) shots.push({ file, src: screen.phone, kind: "phone" });
  };
  for (const file of files("projects")) {
    const p = read(file);
    add(file, p.cover, "desktop");
    add(file, p.phone, "phone");
    for (const g of p.gallery ?? []) add(file, g);
  }
  for (const file of files("work")) for (const s of read(file).shots ?? []) add(file, s, "desktop");

  const wrong = shots.flatMap(({ file, src, kind }) => {
    const on = path.join("public", src);
    if (!fs.existsSync(on)) return [`${file}: ${src} is missing`];
    let size;
    try {
      size = imageSize(fs.readFileSync(on));
    } catch (e) {
      return [`${file}: ${src} cannot be read as an image (${(e as Error).message})`];
    }
    const { width, height } = size;
    const fits = kind === "phone" ? width === 780 || width === 824 : width === 2880 && height === 1800;
    if (knownOff.has(src)) return fits ? [`${file}: ${src} has the right size now; remove it from knownOff (T-25)`] : [];
    return fits ? [] : [`${file}: ${kind} ${src} is ${width} × ${height}, not ${kind === "phone" ? "780 or 824 wide" : "2880 × 1800"}`];
  });
  assert.ok(shots.length > 0, "no screenshots found");
  assert.deepEqual(wrong, []);
});

test("Lighthouse measures pages that exist: the home page and a case study in content/projects", async () => {
  // CI's budgets would otherwise score the 404 page after a case study is renamed or removed in the editor (T-31).
  const rc = await import(pathToFileURL(path.join(process.cwd(), "lighthouserc.mjs")).href);
  const urls: string[] = rc.default.ci.collect.url;
  const missing = urls
    .map((url) => new URL(url).pathname)
    .filter((p) => p !== "/" && !(p.startsWith("/projects/") && fs.existsSync(path.join("content/projects", `${p.slice("/projects/".length)}.json`))));
  assert.ok(urls.some((url) => new URL(url).pathname.startsWith("/projects/")), "no case study is measured");
  assert.deepEqual(missing, []);
});

test("every project and work address is used once, and none is the name of one of the home page's own sections", () => {
  // The home page gives each entry its address as its id, and a case study's All projects leads there (/#<address>),
  // so two entries with one address, or one named like a section, would send the reader to the wrong place (UX-16).
  // The editor checks each collection's addresses on its own, not across the two.
  // ponytail: the home page's own ids, written here; a new section's id goes here too.
  const own = new Set(["main", "top", "work", "projects", "experience", "toolbox", "contact"]);
  const entries = ["projects", "work"].flatMap((dir) =>
    fs
      .readdirSync(path.join("content", dir))
      .filter((f) => f.endsWith(".json"))
      .map((f) => ({ file: `content/${dir}/${f}`, address: f.slice(0, -".json".length) })),
  );
  const clashes = entries
    .filter(({ address }, i) => own.has(address) || entries.findIndex((e) => e.address === address) !== i)
    .map(({ file }) => file);
  assert.deepEqual(clashes, []);
});
