// `npm run test:bots`, after `npm run build`: every page as a link-preview bot gets it on Vercel, whose functions have
// no public/shots (T-42). Next renders each page again on request for these bots (the user-agent rule in
// .next/prerender-manifest.json), and a screenshot size missing from SHOT_SIZES answered them with a 500. Playwright's
// server has the files, so CI could not see that; this starts the build with e2e/no-shots.mjs loaded, which makes the
// server see public/shots as missing while the files stay where they are.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Not Playwright's 3000, so a dev server there does not answer instead; this computer only, like `npm run dev`.
const port = 3042;
const site = `http://127.0.0.1:${port}`;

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

const answers = async (page, bot) => (await fetch(`${site}${page}`, { headers: { "user-agent": bot } })).status;
if (await answers("/robots.txt", "check").catch(() => 0)) throw new Error(`Port ${port} is already in use; stop that server first.`);

const noShots = pathToFileURL(path.resolve("e2e/no-shots.mjs")).href;
// The server's errors (an ENOENT names the missing file) go to this run's output.
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  env: { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --import=${noShots}`.trim() },
  stdio: ["ignore", "ignore", "inherit"],
});

const failures = [];
try {
  for (let waited = 0; !(await answers("/robots.txt", "check").catch(() => 0)); waited += 500) {
    if (server.exitCode !== null) throw new Error(`next start stopped (exit ${server.exitCode}); was the site built?`);
    if (waited > 60_000) throw new Error("next start did not answer within 60 s");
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
}
if (failures.length) {
  console.error(`Link-preview bots would get errors on Vercel (T-42):\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`${pages.length} pages, each as ${bots.length} bots, with public/shots hidden from the server: all 200.`);
