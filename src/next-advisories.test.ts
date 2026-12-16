import assert from "node:assert/strict";
import { test } from "node:test";

import { affecting, check } from "./next-advisories.ts";

// Shaped like GitHub's answer for Next.js's advisories: one entry per release line, each with its fix.
function advisory(fixes: string, more: { withdrawn_at?: string; name?: string } = {}) {
  return {
    ghsa_id: "GHSA-test",
    html_url: "https://github.com/vercel/next.js/security/advisories/GHSA-test",
    severity: "high",
    withdrawn_at: more.withdrawn_at ?? null,
    vulnerabilities: [
      { package: { ecosystem: "npm", name: "next" }, patched_versions: "15.5.31" },
      { package: { ecosystem: "npm", name: more.name ?? "next" }, patched_versions: fixes },
    ],
  };
}
const reported = (fixes: string, version: string) => affecting([advisory(fixes)], version);

test("an advisory with a fix newer than the installed next is reported, with that fix", () => {
  assert.deepEqual(reported("16.5.2", "16.5.0"), [
    "GHSA-test (high): fixed in next 16.5.2; this site runs 16.5.0. https://github.com/vercel/next.js/security/advisories/GHSA-test",
  ]);
});

test("the fixed version, and later ones, pass", () => {
  for (const version of ["16.5.2", "16.5.3", "16.6.0", "17.0.0"]) assert.deepEqual(reported("16.5.2", version), [], version);
});

test("the fix for the installed minor counts first, so an older minor's backport neither passes nor fails it", () => {
  const cases: [fixes: string, version: string, fix: string | undefined][] = [
    ["16.4.9, 16.5.3", "16.5.2", "16.5.3"],
    ["16.4.9, 16.5.3", "16.4.9", undefined],
    ["16.4.9, 16.5.3", "16.4.8", "16.4.9"],
    ["16.0.11, 16.1.5", "16.5.2", undefined],
    ["16.0.11, 16.1.5", "16.1.4", "16.1.5"],
    ["16.0.11, 16.1.5", "16.2.0", undefined],
    ["16.6.1", "16.5.2", "16.6.1"],
    ["16.5.0-canary.20, 16.5.2", "16.5.1", "16.5.2"],
  ];
  for (const [fixes, version, fix] of cases) {
    const found = reported(fixes, version);
    assert.equal(found.length, fix ? 1 : 0, `${version} with ${fixes}`);
    if (fix) assert.match(found[0], new RegExp(`fixed in next ${fix.replaceAll(".", "\\.")};`));
  }
});

test("fixes written loosely are read: a v prefix, a list, a canary release", () => {
  const fixes = "v16.0.7, v15.5.7, 16.1.0-canary.12";
  assert.equal(reported(fixes, "16.0.6").length, 1);
  assert.equal(reported(fixes, "16.1.0-canary.11").length, 1);
  assert.deepEqual(reported(fixes, "16.1.0"), []);
  assert.deepEqual(reported(fixes, "16.0.7"), []);
});

test("a withdrawn advisory, another package's, and one with no fix for the installed major are left out", () => {
  const advisories = [
    advisory("99.0.0", { withdrawn_at: "2026-12-01T00:00:00Z" }),
    advisory("16.9.9", { name: "@next/font" }),
    advisory("15.5.32"),
    advisory("16.3.?"),
  ];
  assert.deepEqual(affecting(advisories, "16.5.2"), []);
});

// The run's own steps, with the lockfile's text and GitHub's answer faked (testing rule 6).
test("the run reads the installed next from the lockfile, and stops on GitHub's error rather than passing", async () => {
  const lock = JSON.stringify({ packages: { "node_modules/next": { version: "16.5.0" } } });
  const answer = (body: unknown, status = 200) => async () => Response.json(body, { status });
  const run = await check(lock, answer([advisory("16.5.2")]));
  assert.equal(run.version, "16.5.0");
  assert.equal(run.found.length, 1);
  await assert.rejects(check(lock, answer({ message: "rate limited" }, 403)), /GitHub answered 403/);
  await assert.rejects(check("{}", answer([])), /names no installed next/);
});
