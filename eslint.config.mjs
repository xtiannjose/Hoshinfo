import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// A text value of its own (any bracketed or parenthesised text- value, which Tailwind may read as a size) or one of
// Tailwind's own size names, with or without Tailwind 4's leading ! for important (T-22): the type scale's six steps
// and the colour tokens in src/app/globals.css are the only values (F-4, docs/specs/type-scale.md). Written without a sample class, since Tailwind builds CSS from any it finds.
const ownValue = String.raw`/(^|[\s:!])text-([[(]|(xs|sm|base|lg|[2-9]?xl)(?![\w-]))/`;
const message = "Use a step of the type scale (text-display to text-label) or a colour token from src/app/globals.css.";
export const typeScaleRule = [
  "error",
  { selector: `Literal[value=${ownValue}]`, message },
  { selector: `TemplateElement[value.raw=${ownValue}]`, message },
];

// Every Phosphor icon carries all six of its weights (node_modules/@phosphor-icons/react/dist/csr/Copy.es.js and
// dist/ssr/Copy.es.js, line 3, both import dist/defs/Copy.es.js), so an icon imported into the browser's JavaScript
// costs every weight, about 5 kB on every page for six icons. A server component draws it from /ssr and passes it to a
// client component as a prop (T-39, docs/specs/lighter-home-page-js.md). Type imports ship nothing.
const phosphor = String.raw`/^@phosphor-icons\/react/`;
const notSsr = String.raw`/^@phosphor-icons\/react(?!\/(dist\/)?ssr(\/|$))/`;
const useClient = "ExpressionStatement[directive='use client']";
export const iconRule = [
  "error",
  {
    selector: `Program:not(:has(> ${useClient})) ImportDeclaration[importKind!='type'][source.value=${notSsr}]`,
    message: "Import icons from @phosphor-icons/react/ssr.",
  },
  {
    selector: `Program:has(> ${useClient}) ImportDeclaration[importKind!='type'][source.value=${phosphor}]`,
    message: "Draw the icon in a server component (@phosphor-icons/react/ssr) and pass it to this client component as a prop.",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    // The rule's own test holds refused samples on purpose.
    ignores: ["src/**/*.test.ts"],
    rules: { "no-restricted-syntax": [...typeScaleRule, ...iconRule.slice(1)] },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Copies from Hoshiflow, the workflow kit: never edited here (docs/workflow/WORKFLOW.md).
    "docs/workflow/**",
  ]),
]);

export default eslintConfig;
