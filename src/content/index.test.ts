import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { afterEach, mock, test } from "node:test";

import { careerSpan, getExperience, getSite, getWork, readProjects, tintOf, usedIn, written } from "./index.ts";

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
  fakeContent({ "work/no-shots.json": { order: 1, name: "No shots", company: "Example Org", summary: "x", stack: [] } });
  assert.throws(() => getWork(), /^Error: content\/work\/no-shots\.json: /);
});

test("careerSpan: the earliest year to the latest, or to Now, whatever order the roles are in", () => {
  // A new role left at the bottom of the editor's list gave "2027 - Now" (T-21, audit SYNC-5).
  assert.equal(careerSpan(["Nov 2025 - Now", "Feb - May 2025", "May - Aug 2022"]), "2022 - Now");
  assert.equal(careerSpan(["May - Aug 2022", "Feb - May 2025", "Jan 2027 - Now"]), "2022 - Now");
  assert.equal(careerSpan(["Feb - May 2025", "May - Aug 2022"]), "2022 - 2025");
  assert.equal(careerSpan(["2019 \u2013 2021"]), "2019 - 2021");
  assert.equal(careerSpan([]), undefined);
});
