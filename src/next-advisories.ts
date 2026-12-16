// The daily check of Next.js's own security advisories (docs/specs/next-advisory-check.md). npm audit and Dependabot
// read GitHub's advisory database, which still lacked Next.js's advisories of 2026-12-15 a day later, so this reads
// them where Next.js publishes them and fails when one names a fix newer than the installed `next`; GitHub then emails
// the owner. .github/workflows/next-advisories.yml runs it; by hand: node src/next-advisories.ts
import { readFileSync } from "node:fs";

type Advisory = {
  ghsa_id: string;
  html_url: string;
  severity: string;
  withdrawn_at: string | null;
  vulnerabilities: { package: { ecosystem: string; name: string } | null; patched_versions: string | null }[] | null;
};
type Version = { text: string; numbers: number[]; pre?: string };

// Every x.y.z in a text. Next.js writes its fixes freely ("16.5.2", "v16.0.7, v15.5.7", "16.1.0-canary.12"), and its
// affected ranges more freely still (">= 13.3, >= 14", "10.x", "16.3.?"), so only the fixes are read.
const versionsIn = (text: string): Version[] =>
  [...text.matchAll(/(\d+)\.(\d+)\.(\d+)(?:-([\w.]+))?/g)].map((match) => ({
    text: match[0],
    numbers: match.slice(1, 4).map(Number),
    pre: match[4],
  }));

// Below 0, 0 or above 0, as semver orders versions: a prerelease comes before its release.
function compare(a: Version, b: Version) {
  for (let i = 0; i < 3; i++) if (a.numbers[i] !== b.numbers[i]) return a.numbers[i] - b.numbers[i];
  if (a.pre === b.pre) return 0;
  if (!a.pre || !b.pre) return a.pre ? -1 : 1;
  return a.pre.localeCompare(b.pre, "en", { numeric: true });
}

// The fix the installed version needs: the newest for its own minor line when the advisory lists one (Next.js
// backports to older minors, such as "16.0.11, 16.1.5", and some advisories list a canary before the release), or else
// the newest for its major. None when it already has it, or the advisory lists no fix for its major.
// ponytail: a fix written without a full version ("16.3.?") is skipped, as Dependabot and the monthly check still
// catch it; reading the affected ranges for those would be the upgrade, if one is ever missed.
function neededFix(fixes: Version[], installed: Version) {
  const major = fixes.filter((fix) => fix.numbers[0] === installed.numbers[0]).sort(compare);
  const fix = major.findLast((each) => each.numbers[1] === installed.numbers[1]) ?? major.at(-1);
  return fix && compare(fix, installed) > 0 ? fix : undefined;
}

// One line per advisory that names a fix newer than `version`.
export function affecting(advisories: Advisory[], version: string): string[] {
  const [installed] = versionsIn(version);
  if (!installed || installed.text !== version) throw new Error(`Cannot read the installed next version "${version}"`);
  return advisories.flatMap((advisory) => {
    if (advisory.withdrawn_at) return [];
    const fixes = (advisory.vulnerabilities ?? [])
      .filter((entry) => entry.package?.ecosystem === "npm" && entry.package.name === "next")
      .flatMap((entry) => versionsIn(entry.patched_versions ?? ""));
    const fix = neededFix(fixes, installed);
    return fix ? [`${advisory.ghsa_id} (${advisory.severity}): fixed in next ${fix.text}; this site runs ${version}. ${advisory.html_url}`] : [];
  });
}

// ponytail: only the newest 100 advisories, as a version older than that many has far bigger problems than this check;
// following the answer's Link header past the first page would be the upgrade.
const ADVISORIES = "https://api.github.com/repos/vercel/next.js/security-advisories?state=published&sort=published&direction=desc&per_page=100";

// The installed next (from the lockfile's text) and the advisories that name a newer fix. `get` fetches a URL.
export async function check(lockText: string, get: (url: string) => Promise<Response>) {
  const version: string | undefined = JSON.parse(lockText).packages?.["node_modules/next"]?.version;
  if (!version) throw new Error("package-lock.json names no installed next");
  const response = await get(ADVISORIES);
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for Next.js's advisories`);
  return { version, found: affecting(await response.json(), version) };
}

if (import.meta.main) {
  const token = process.env.GITHUB_TOKEN;
  const headers = { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) };
  const { version, found } = await check(readFileSync("package-lock.json", "utf8"), (url) => fetch(url, { headers }));
  if (found.length === 0) {
    console.log(`next ${version}: no published Next.js advisory names a newer fix.`);
  } else {
    for (const line of found) console.error(line);
    console.error("Update next and eslint-config-next to the fixed version on a branch (docs/workflow/WORKFLOW.md section 4, step 8).");
    process.exitCode = 1;
  }
}
