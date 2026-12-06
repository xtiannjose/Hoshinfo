import assert from "node:assert/strict";
import { test } from "node:test";

import { Linter } from "eslint";

import { typeScaleRule } from "../../eslint.config.mjs";

// The lint rule that keeps the type scale in globals.css the only text sizes (docs/specs/type-scale.md). Each sample is
// linted as a plain string and as a template string, as class names are written both ways.
function refused(classes: string) {
  const code = `export const a = ${JSON.stringify(classes)}; export const b = \`${classes} \${a}\`;`;
  return new Linter().verify(code, { rules: { "no-restricted-syntax": typeScaleRule as Linter.RuleEntry } }).length === 2;
}

test("a text value of its own, or Tailwind's own size, is refused", () => {
  for (const own of ["text-sm", "p-2 text-xl", "md:text-5xl", "text-base", "text-xs", "max-sm:text-[19px]", "text-[.9rem]", "text-[length:15px]", "text-[min(5vw,3rem)]", "text-(length:--x)", "text-[#fff]", "!text-[19px]", "md:!text-sm"]) {
    assert.ok(refused(own), own);
  }
});

test("the scale's steps, the colour tokens and other text- utilities pass", () => {
  for (const ok of ["text-display text-title text-lead text-body text-small text-label", "text-muted text-star-ink text-ink text-bg", "text-center text-right text-balance", "context-xl"]) {
    assert.ok(!refused(ok), ok);
  }
});
