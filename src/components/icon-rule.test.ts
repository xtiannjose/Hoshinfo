import assert from "node:assert/strict";
import { test } from "node:test";

import { Linter } from "eslint";

import { iconRule } from "../../eslint.config.mjs";

// The lint rule that keeps Phosphor's icons out of the browser's JavaScript (T-39, docs/specs/lighter-home-page-js.md).
function messages(code: string) {
  return new Linter()
    .verify(code, { rules: { "no-restricted-syntax": iconRule as Linter.RuleEntry } })
    .map((m) => m.message);
}

const icon = (from: string, client = false) =>
  `${client ? '"use client";\n' : ""}import { CopyIcon } from "${from}";\nexport const a = CopyIcon;`;

test("a server component may import icons from /ssr only", () => {
  for (const from of ["@phosphor-icons/react/ssr", "@phosphor-icons/react/dist/ssr", "@phosphor-icons/react/dist/ssr/Copy"]) {
    assert.deepEqual(messages(icon(from)), [], from);
  }
  for (const from of ["@phosphor-icons/react", "@phosphor-icons/react/Copy", "@phosphor-icons/react/dist/csr/Copy", "@phosphor-icons/react/dist/icons/Copy", "@phosphor-icons/react/ssrx"]) {
    assert.deepEqual(messages(icon(from)), ["Import icons from @phosphor-icons/react/ssr."], from);
  }
});

test("a client component imports no icon at all, not even from /ssr", () => {
  for (const from of ["@phosphor-icons/react", "@phosphor-icons/react/ssr", "@phosphor-icons/react/dist/csr/Copy"]) {
    assert.equal(messages(icon(from, true)).length, 1, from);
    assert.match(messages(icon(from, true))[0], /pass it to this client component as a prop/, from);
  }
});

test("other imports pass, in either kind of component", () => {
  for (const client of [false, true]) {
    assert.deepEqual(messages(icon("react", client)), []);
  }
});
