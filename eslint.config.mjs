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

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    // The rule's own test holds refused samples on purpose.
    ignores: ["src/**/*.test.ts"],
    rules: {
      "no-restricted-syntax": typeScaleRule,
      // Phosphor's client build ships every weight of each icon it draws, about 5 KiB on every page for six icons, so
      // the server draws them and passes them into client components as props (T-39, docs/specs/lighter-home-page-js.md).
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@phosphor-icons/react",
              message: "Import from @phosphor-icons/react/ssr in a server component, and pass the icon to a client one as a prop.",
            },
          ],
        },
      ],
    },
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
