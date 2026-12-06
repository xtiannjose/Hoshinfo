import assert from "node:assert/strict";
import { test } from "node:test";

import editor from "../../keystatic.config.ts";

// Each field's own validate(), the one the editor runs before a save (@keystatic/core). It throws on a
// value it refuses and returns the value otherwise (T-21, audit F-04).
type Field = { validate: (value: unknown) => unknown };
const refuses = (field: Field, value: unknown) => assert.throws(() => field.validate(value), `refuses ${JSON.stringify(value)}`);
const accepts = (field: Field, value: unknown) => assert.doesNotThrow(() => field.validate(value), `accepts ${JSON.stringify(value)}`);

const projects = editor.collections!.projects.schema as unknown as Record<string, Field & { fields: Record<string, Field>; element: Field }>;
const work = editor.collections!.work.schema as unknown as Record<string, Field>;
const site = editor.singletons!.site.schema as unknown as Record<string, Field>;

test("the editor: every link must start with https://, and an optional one may stay empty", () => {
  for (const [where, field] of Object.entries({ "project live": projects.live, "project code": projects.code, "work live": work.live, github: site.github, linkedin: site.linkedin, "site address": site.url })) {
    for (const bad of ["hoshikopi.vercel.app", "//evil.example", "ftp://x", "/projects/x", "http://example.org"]) {
      assert.throws(() => field.validate(bad), `${where} refuses ${bad}`);
    }
    accepts(field, "https://example.org/a");
  }
  accepts(projects.live, "");
  accepts(work.live, "");
  refuses(projects.code, "");
});

test("the editor: an address is lowercase letters, digits and hyphens, as the 404 proxy expects", () => {
  for (const name of [projects.name, work.name]) {
    for (const slug of ["HoshiCaps", "hoshi_kopi", "hoshi kopi", "café"]) refuses(name, { name: "Hoshi", slug });
    accepts(name, { name: "Hoshi Caps", slug: "hoshi-caps-2" });
  }
});

test("the editor: required text refuses a value that is only spaces", () => {
  for (const field of [projects.tagline, projects.summary, projects.cover.fields.alt, projects.cover.fields.caption, projects.features.element, projects.stack.element, site.brand]) {
    refuses(field, " ");
    accepts(field, "Words");
  }
  refuses(projects.name, { name: " ", slug: "x" });
});

test("the editor: a tagline is at most 160 characters, so it fits the link-preview card", () => {
  accepts(projects.tagline, "x".repeat(160));
  refuses(projects.tagline, "x".repeat(161));
});
