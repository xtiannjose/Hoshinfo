// `npm run test:bots`, after `npm run build`: every page as a link-preview bot gets it on Vercel, whose functions have
// no public/shots (T-42). Next renders each page again on request for these bots (the user-agent rule in
// .next/prerender-manifest.json), and a screenshot size missing from SHOT_SIZES answered them with a 500. CI cannot see
// that through Playwright, whose server has the files, so this hides public/shots while it runs and puts it back after.
import { spawn } from "node:child_process";
import fs from "node:fs";

const shots = "public/shots";
// Outside public/ (which the server serves) and .next/ (which the next build empties).
const hidden = "shots-hidden-by-test-bots";
// Not Playwright's 3000, so a dev server there does not answer instead.
const port = 3042;
const site = `http://127.0.0.1:${port}`;

// A run killed before it put the folder back: put it back first.
if (fs.existsSync(hidden) && !fs.existsSync(shots)) fs.renameSync(hidden, shots);

const pages = [
  "/",
  "/accessibility",
  ...fs
    .readdirSync("content/projects")
    .filter((file) => file.endsWith(".json"))
    .map((file) => `/projects/${file.slice(0, -".json".length)}`),
  "/robots.txt",
  "/sitemap.xml",
];
// Link previews, and PageSpeed Insights, whose Lighthouse matches the same rule.
const bots = ["LinkedInBot/1.0", "Slackbot-LinkExpanding 1.0", "facebookexternalhit/1.1", "Chrome-Lighthouse"];

const answers = async (path, bot) => (await fetch(`${site}${path}`, { headers: { "user-agent": bot } })).status;
if (await answers("/robots.txt", "check").catch(() => 0)) throw new Error(`Port ${port} is already in use; stop that server first.`);

fs.renameSync(shots, hidden);
const restore = () => fs.existsSync(hidden) && fs.renameSync(hidden, shots);
// The server's errors (an ENOENT names the missing file) go to this run's output.
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: ["ignore", "ignore", "inherit"] });
process.on("SIGINT", () => (server.kill(), restore(), process.exit(130)));

const failures = [];
try {
  for (let waited = 0; !(await answers("/robots.txt", "check").catch(() => 0)); waited += 500) {
    if (server.exitCode !== null || waited > 60_000) throw new Error("next start did not answer within 60 s; was the site built?");
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  for (const bot of bots) {
    for (const page of pages) {
      const status = await answers(page, bot);
      if (status !== 200) failures.push(`${status} for ${page} as ${bot}`);
    }
  }
} finally {
  server.kill();
  restore();
}
if (failures.length) {
  console.error(`Link-preview bots would get errors on Vercel (T-42):\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`${pages.length} pages, each as ${bots.length} bots with public/shots hidden: all 200.`);
