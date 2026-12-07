import assert from "node:assert/strict";
import { test } from "node:test";

import pkg from "../package.json" with { type: "json" };

// In development the editor writes content/ and public/shots/ through Keystatic's local API, which has no sign-in, and
// `next dev` listens on 0.0.0.0 by default, so any device on the network could write there (audit SECURITY-5).
test("npm run dev listens on this computer only", () => {
  assert.match(pkg.scripts.dev, /(^|\s)(-H|--hostname) 127\.0\.0\.1(\s|$)/);
});
