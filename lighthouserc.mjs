// Lighthouse CI's settings: the budgets a pull request must meet, on the home page and one case study. The case study is
// the first in the content's own order (order, then name: src/content/index.ts's sort, copied here, and check:content
// checks the two agree), read from content/projects, so renaming or removing one in the editor cannot leave
// Lighthouse scoring the 404 page (T-31). With no case study it measures the home page alone.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(import.meta.dirname, "content/projects");
const [first] = fs
  .readdirSync(dir)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({ ...JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")), slug: file.slice(0, -".json".length) }))
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

const config = {
  ci: {
    collect: {
      startServerCommand: "npm start",
      startServerReadyPattern: "Ready",
      url: ["http://localhost:3000/", ...(first ? [`http://localhost:3000/projects/${first.slug}`] : [])],
      numberOfRuns: 5,
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.85, aggregationMethod: "median" }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 1 }],
        "categories:seo": ["error", { minScore: 1 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, aggregationMethod: "median" }],
      },
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};

export default config;
