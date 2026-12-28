import assert from "node:assert/strict";
import { test } from "node:test";

import { editorHref } from "./editor-storage.ts";

const keys = ["NODE_ENV", "NEXT_PUBLIC_KEYSTATIC_STORAGE"];

// Sets the two variables to the given values (a missing one is unset) and returns the Experience pencil's link.
function linkIn(env: Record<string, string | undefined>) {
  for (const key of keys) Reflect.deleteProperty(process.env, key);
  for (const [key, value] of Object.entries(env)) if (value !== undefined) process.env[key] = value;
  return editorHref("singleton/experience");
}

test("a pencil links the editor's branch route in GitHub mode, and its plain route in local mode", (t) => {
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  t.after(() => linkIn(saved));
  assert.equal(linkIn({ NODE_ENV: "development" }), "/keystatic/singleton/experience");
  assert.equal(linkIn({ NODE_ENV: "production" }), "/keystatic/branch/main/singleton/experience");
  // How the GitHub App is first set up in development (README.md, setup steps 1 to 5).
  assert.equal(linkIn({ NODE_ENV: "development", NEXT_PUBLIC_KEYSTATIC_STORAGE: "github" }), "/keystatic/branch/main/singleton/experience");
});
