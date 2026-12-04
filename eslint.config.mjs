import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// A font size of its own, such as text-[15px], text-[clamp(...)] or Tailwind's text-sm: the type scale's six steps
// in src/app/globals.css are the only sizes (F-4, docs/specs/type-scale.md).
const ownSize = String.raw`/(^|[\s:])text-(\[(\d|clamp)|(xs|sm|base|lg|[2-9]?xl)(?![\w-]))/`;
const sizeMessage = "Use a step of the type scale (text-display, -title, -lead, -body, -small, -label) in src/app/globals.css.";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${ownSize}]`, message: sizeMessage },
        { selector: `TemplateElement[value.raw=${ownSize}]`, message: sizeMessage },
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
