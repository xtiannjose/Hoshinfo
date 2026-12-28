import fs from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { tintOf } from "../src/content/index.ts";

// Every case study in content/projects/, as src/content/index.ts names them, so one added in the live
// editor (a commit straight to main) is checked too.
const caseStudies = fs.readdirSync("content/projects").filter((f) => f.endsWith(".json"));
const studyPages = caseStudies.map((f) => `/projects/${f.slice(0, -".json".length)}`);
// Undefined with no case study, which the tests that need one skip on.
const firstStudy = studyPages[0];
// With the accessibility statement (docs/specs/last-portfolio-ideas.md, idea 7).
const pages = ["/", ...studyPages, "/accessibility"];

// Expected values come from the content files too, so an ordinary save in the editor keeps CI green (T-22, audit F-05).
/** A content file, parsed; a broken one names itself, as the reader does. */
const json = (file: string) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${file}: ${(e as Error).message}`, { cause: e });
  }
};
const site = json("content/site.json");
type Screen = { kind?: string; image: string; phone?: string | null };
type ProjectFile = {
  slug: string;
  name: string;
  tagline: string;
  live?: string | null;
  code: string;
  stack?: string[];
  cover: Screen;
  gallery?: Screen[];
  facts?: { value: string; label: string }[];
  build?: { title: string; record?: string }[];
  architecture?: { label: string; nodes?: { name: string; tech?: string }[] }[];
};
const projects: ProjectFile[] = caseStudies.map((f) => ({ ...json(`content/projects/${f}`), slug: f.slice(0, -".json".length) }));
/** The first case study that has what a test needs; with none, the test is skipped rather than failed. */
const projectWith = (has: (project: ProjectFile) => boolean) => projects.find(has);
const shotsOf = (project: ProjectFile, kind: "desktop" | "phone") => (project.gallery ?? []).filter((s) => (s.kind ?? "desktop") === kind);

/** Scrolls the page through once, so lazy images have loaded before checks. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
}

test.describe("every page", () => {
  for (const path of pages) {
    test(`${path} loads without errors, sideways scroll or missing previews`, async ({ page }) => {
      test.slow(); // four widths per page, and its preview and icon fetched
      const errors: string[] = [];
      // Safari reports a background prefetch (?_rsc=) that the next navigation cancels, sometimes as a
      // console error and sometimes as an uncaught one; neither is a fault in the page.
      const record = (text: string) => !/_rsc=.*access control checks/.test(text) && errors.push(text);
      page.on("pageerror", (e) => record(e.message));
      page.on("console", (m) => m.type() === "error" && record(m.text()));
      for (const width of [1440, 768, 390, 360]) {
        await page.setViewportSize({ width, height: 800 });
        // A browser may revalidate a page it has just loaded and get 304 Not Modified, so any answer below 400 is a page.
        expect((await page.goto(path))?.status(), path).toBeLessThan(400);
        await scrollThrough(page);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(scrollWidth, `page wider than ${width}px`).toBeLessThanOrEqual(width);
      }
      expect(errors).toEqual([]);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      // The link preview and the icon load, not only their tags (T-22, audit QA-5, QA-7). The preview's tag names the
      // live address (metadataBase), so its path is fetched from this server.
      for (const [selector, attribute] of [['meta[property="og:image"]', "content"], ['link[rel="icon"]', "href"]]) {
        const { pathname, search } = new URL((await page.locator(selector).first().getAttribute(attribute))!, "http://localhost");
        const response = await page.request.get(pathname + search);
        expect(response.status(), `${path}: ${selector}`).toBe(200);
        expect(response.headers()["content-type"], `${path}: ${selector}`).toMatch(/^image\//);
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      // cjose.dev answers with a 308 to www.cjose.dev, so the canonical address and og:url name www,
      // the address that serves the pages (T-18).
      const www = /^https:\/\/www\.cjose\.dev(\/|$)/;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", www);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", www);
    });
  }

  test("link previews name the site", async ({ page }) => {
    // A case study's own openGraph replaces the layout's whole, so it must name the site itself (audit DEV-9).
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:site_name"]'), path).toHaveAttribute("content", site.brand);
    }
  });

  test("every page names its own address as canonical and og:url", async ({ page }) => {
    // A page that sets no address of its own inherits the home page's "/" from the layout (audit EGM-IR-3).
    for (const path of pages) {
      await page.goto(path);
      const own = new URL(path, site.url).toString().replace(/\/$/, "");
      for (const [selector, attribute] of [['link[rel="canonical"]', "href"], ['meta[property="og:url"]', "content"]]) {
        expect((await page.locator(selector).getAttribute(attribute))?.replace(/\/$/, ""), `${path}: ${selector}`).toBe(own);
      }
    }
  });

  test("the home page alone names the site and its owner in JSON-LD, from the content (ADR-0006)", async ({ page }) => {
    await page.goto("/");
    const block = page.locator('script[type="application/ld+json"]');
    await expect(block).toHaveCount(1);
    expect(JSON.parse((await block.textContent())!)).toEqual({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebSite", name: site.brand, url: site.url },
        {
          "@type": "Person",
          name: site.name,
          url: site.url,
          jobTitle: site.role,
          workLocation: { "@type": "Place", name: site.location },
          sameAs: [site.github, site.linkedin],
        },
      ],
    });
    for (const path of pages.slice(1)) {
      await page.goto(path);
      await expect(page.locator('script[type="application/ld+json"]'), path).toHaveCount(0);
    }
  });

  test("every image's sizes match the width it is drawn at, so the browser fetches the right file", async ({ page, isMobile }) => {
    test.skip(isMobile, "the test sets its own widths");
    test.slow(); // seven widths per page
    // Too large a sizes fetches bytes nobody sees; too small a one leaves a soft image on a sharp screen (audit DEV-3).
    // Each sizes is resolved as the browser does: the first part whose media query matches, measured as a CSS width.
    // 1000 px sits between 956, where a Section puts its content beside its label, and Tailwind's 1024.
    const misses: string[] = [];
    for (const path of pages) {
      for (const width of [375, 768, 1000, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const found = await page.evaluate(() => {
          const px = (sizes: string) => {
            // Split at the commas between parts, not those inside min(), max() or calc().
            const parts = [""];
            let depth = 0;
            for (const ch of sizes) {
              depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
              if (ch === "," && depth === 0) parts.push("");
              else parts[parts.length - 1] += ch;
            }
            for (const part of parts.map((p) => p.trim())) {
              // The length is the last word outside brackets; anything before it is the media query, which may itself be
              // compound, "(min-width: 640px) and (max-width: 1023px)".
              let gap = -1;
              for (let i = 0, d = 0; i < part.length; i++) {
                d += part[i] === "(" ? 1 : part[i] === ")" ? -1 : 0;
                if (d === 0 && part[i] === " ") gap = i;
              }
              const [media, length] = gap < 0 ? [null, part] : [part.slice(0, gap).trim(), part.slice(gap + 1)];
              if (media && !matchMedia(media).matches) continue;
              const probe = Object.assign(document.createElement("div"), { style: `position:absolute;width:${length}` });
              document.body.append(probe);
              const resolved = probe.getBoundingClientRect().width;
              probe.remove();
              return resolved;
            }
            return 0;
          };
          return [...document.querySelectorAll("img[sizes]")].flatMap((img) => {
            const drawn = img.getBoundingClientRect().width;
            if (!drawn) return []; // hidden at this width
            const picture = img.parentElement?.tagName === "PICTURE" ? img.parentElement : null;
            const source = picture && [...picture.querySelectorAll("source")].find((s) => matchMedia(s.media).matches);
            const sizes = (source ?? img).getAttribute("sizes")!;
            const src = img.getAttribute("src")!;
            return [{ file: new URL(src, location.href).searchParams.get("url") ?? src, sizes: px(sizes), drawn }];
          });
        });
        for (const { file, sizes, drawn } of found) {
          const ratio = sizes / drawn;
          // ponytail: one band for every image; a slight overshoot costs little, a shortfall shows as blur on 2x.
          if (ratio < 0.9 || ratio > 1.3) misses.push(`${path} at ${width}: ${file} sizes ${Math.round(sizes)} px, drawn ${Math.round(drawn)} px`);
        }
      }
    }
    expect(misses).toEqual([]);
  });

  test("the moon and the paper grain have hashed addresses, so a return visit need not ask for them again", async ({ page }) => {
    // Files in public/ go out with max-age=0, so a returning visitor asked again for each, the moon (the largest paint
    // on wide screens) included; an imported file gets a hashed address that may be cached for good (audit PERF-SEO-7).
    await page.goto("/");
    const src = new URL((await page.locator("section:has(h1) img").getAttribute("src"))!, "http://localhost");
    expect(src.searchParams.get("url")).toMatch(/^\/_next\/static\/media\/moon\./);
    expect((await page.request.get(src.pathname + src.search)).headers()["cache-control"]).toContain("immutable");
    // Read from the style rules, as the grain shows only by day.
    const rules = await page.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules].map((r) => r.cssText)).join("\n"));
    expect(rules).toMatch(/url\("?\/_next\/static\/media\/grain\./);
  });

  test("a phone cover can be fetched 480 px wide, between Next's 384 and 640 steps", async ({ page }) => {
    // A phone cover's slot is about 400 device pixels on a 2x phone; with 384 then 640 it took the 640 file, about a
    // third more bytes, on the case study's largest paint too (audit PERF-SEO-6).
    await page.goto("/");
    await expect(page.locator("picture img").first()).toHaveAttribute("srcset", / 480w(,|$)/);
  });

  test("/favicon.ico answers with the site's icon, for tools that ask for it by name", async ({ request }) => {
    // Browser tabs follow <link rel="icon"> to /icon; feed readers, bookmarks and some crawlers ask for /favicon.ico
    // and got the 404 page (audit QA-12).
    const response = await request.get("/favicon.ico");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  });

  test("the Apple touch icon is the star at 180 px, square to the edges", async ({ page }) => {
    // iOS rounds a Home Screen icon's corners itself and fills transparent ones black (docs/specs/portfolio-ideas.md,
    // idea 11), so the icon reaches every corner.
    for (const path of [...pages, "/foo"]) {
      await page.goto(path);
      await expect(page.locator('link[rel="apple-touch-icon"]'), path).toHaveCount(1);
    }
    const href = (await page.locator('link[rel="apple-touch-icon"]').getAttribute("href"))!;
    const icon = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight });
      const context = canvas.getContext("2d")!;
      context.drawImage(img, 0, 0);
      const [x, y] = [img.naturalWidth - 1, img.naturalHeight - 1];
      const corners = [[0, 0], [x, 0], [0, y], [x, y]].map(([cx, cy]) => context.getImageData(cx, cy, 1, 1).data[3]);
      return { size: [img.naturalWidth, img.naturalHeight], corners };
    }, href);
    expect(icon).toEqual({ size: [180, 180], corners: [255, 255, 255, 255] });
  });

  test("a case study's link preview is described by its name and tagline", async ({ page }) => {
    // Not by the template ("Case study preview: ..."), which tells a screen reader nothing (audit PERF-SEO-5).
    for (const project of projects) {
      await page.goto(`/projects/${project.slug}`);
      for (const tag of ['meta[property="og:image:alt"]', 'meta[name="twitter:image:alt"]']) {
        await expect(page.locator(tag), `${project.slug}: ${tag}`).toHaveAttribute("content", `${project.name}: ${project.tagline}`);
      }
    }
  });

  test("the home page's link preview is described by the name, role, place and every project", async ({ page }) => {
    // Not by the template ("Portfolio preview: ..."), and from the editor's fields (audit SLOP-1). The projects in the
    // home page's order: the iOne work, then the owner's own, each by its order and then its name.
    await page.goto("/");
    const role = site.role.replace(/^[A-Z][a-z]*\b/, (word: string) => word.toLowerCase());
    const ordered = (dir: string) =>
      fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => json(`${dir}/${f}`) as { name: string; order: number })
        .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
        .map((p) => p.name);
    const names = [...ordered("content/work"), ...ordered("content/projects")];
    const expected = `${site.name}, ${role} in ${site.location}: ${names.join(", ")}`;
    for (const tag of ['meta[property="og:image:alt"]', 'meta[name="twitter:image:alt"]']) {
      await expect(page.locator(tag), tag).toHaveAttribute("content", expected);
    }
  });

  for (const path of ["/foo", "/projects/does-not-exist"]) {
    test(`${path} is a 404 with a way back`, async ({ page }) => {
      expect((await page.goto(path))?.status()).toBe(404);
      await expect(page).toHaveTitle(`Page not found | ${site.brand}`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page could not be found");
      const home = page.getByRole("link", { name: "Home page" });
      await expect(home).toBeVisible();
      expect(await home.evaluate((el) => getComputedStyle(el).borderRadius)).toBe("0px"); // a text link, not a pill
      await expect(page.getByRole("link", { name: "Skip to content" })).toBeAttached(); // the site's chrome
      // Each case study as its name, with the case study's labels and its tagline (docs/specs/portfolio-ideas.md, idea 3).
      const studies = page.locator("#case-studies");
      for (const project of projects) {
        await expect(studies.getByRole("link", { name: project.name, exact: true }), project.slug).toHaveAttribute("href", `/projects/${project.slug}`);
        await expect(studies.getByText(project.tagline, { exact: true }), project.slug).toBeVisible();
      }
      await expect(studies.getByRole("list", { name: "Labels" })).toHaveCount(projects.length);
      // The list keeps the room every page has above the footer, not touching its rule (audit UX-3).
      const last = (await studies.locator("li > p").last().boundingBox())!;
      const footer = (await page.locator("footer").boundingBox())!;
      expect(footer.y - (last.y + last.height), "room between the list and the footer").toBeGreaterThanOrEqual(56);
    });
  }

  test("a page's HTML does not carry the 404 page, nor a third copy of the site's CSS", async ({ request }) => {
    // A root not-found.tsx ships with every page, with its own chrome and its own copy of the stylesheet; the 404
    // is global-not-found.tsx, which does not (audit DEV-6). Two copies stay: the inline <style> and the site
    // layout's (experimental.inlineCss, next.config.ts). The words are the 404 page's own: Next's small built-in
    // fallback, which does ship, also says "This page could not be found".
    for (const path of ["/", `/projects/${projects[0].slug}`]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toContain("The address may be mistyped");
      // Each copy sets --star-soft twice, for Day and for Night.
      expect(html.split("--star-soft:").length - 1, `${path}: the site's CSS, two copies at most`).toBeLessThanOrEqual(4);
    }
  });
});

test.describe("accessibility (WCAG 2.2 AA)", () => {
  // Every page and the 404 page: a blank alt or a low-contrast line on any case study fails here (T-22, audit DEV-10).
  for (const [theme, hour] of [["Day", 10], ["Night", 21]] as const) {
    for (const path of [...pages, "/projects/does-not-exist"]) {
      test(`${path} in ${theme}`, async ({ page }) => {
        test.slow(); // axe on a whole page takes a while, the more so in WebKit
        await page.clock.setFixedTime(new Date(2026, 10, 19, hour));
        await page.goto(path);
        await scrollThrough(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      });
    }
  }

  test("the first Tab is a skip link to the content", async ({ page, browserName }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to content" });
    // Safari's Tab skips links on every site unless the user turns on "Press Tab to highlight each item"
    // (or uses Option+Tab, which this WebKit build cannot press), so there it is focused directly.
    if (browserName === "webkit") await skip.focus();
    else await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    // A full-size target, at least 24 px tall, that leaves the brand link a clear 24 by 24 px of its own where it lies
    // over it (WCAG 2.5.8; audit UX-4).
    const box = (await skip.boundingBox())!;
    const brand = (await page.locator('header a[href="/"]').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(24);
    const apart = box.x + box.width <= brand.x || brand.x + brand.width <= box.x || box.y + box.height <= brand.y || brand.y + brand.height <= box.y;
    const clearRight = brand.x + brand.width - Math.max(brand.x, box.x + box.width);
    const clearBelow = brand.y + brand.height - Math.max(brand.y, box.y + box.height);
    const clear = apart || (clearRight >= 24 && brand.height >= 24) || (clearBelow >= 24 && brand.width >= 24);
    expect(clear, "the skip link leaves the brand link no clear 24 px target").toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    // The jump lands with the content's top at the top of the window.
    await expect.poll(async () => Math.round((await page.locator("main").boundingBox())!.y)).toBe(0);
  });
});

test("with WCAG's text spacing at 320 px the home page does not scroll sideways, and the headline stays whole", async ({ page, isMobile }) => {
  test.skip(isMobile, "the test sets its own width");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  // The overrides of WCAG 1.4.12, as a reader's text-spacing extension sets them (audit UX-5).
  await page.addStyleTag({
    content: "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }",
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const headlineRight = await page.locator("h1").evaluate((h1) => {
    const range = document.createRange();
    range.selectNodeContents(h1);
    return Math.max(...[...range.getClientRects()].map((r) => r.right));
  });
  expect(headlineRight, "the headline runs past the page").toBeLessThanOrEqual(320);
});

test.describe("header", () => {
  test("columns: the sections, then under Contact the profiles and Email, which leads to the footer", async ({ page }) => {
    await page.goto(firstStudy ?? "/");
    const header = page.getByRole("banner");
    const nav = header.getByRole("navigation", { name: "Main" });
    for (const [name, href] of [["Work", "/#work"], ["Experience", "/#experience"], ["Toolbox", "/#toolbox"]]) {
      await expect(nav.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    await expect(header.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", site.github);
    await expect(header.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", site.linkedin);
    await expect(header.getByRole("link", { name: "Email" })).toHaveAttribute("href", "#contact");
  });

  test("on a phone the header is two short rows: the name with the theme switch, then the links", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the phone header");
    await page.goto("/");
    const header = await page.getByRole("banner").boundingBox();
    expect(header?.height ?? 999).toBeLessThanOrEqual(190); // 335 px before (docs/research/portfolio-look.md)
    const name = await page.getByRole("banner").getByRole("link").first().boundingBox();
    const day = await page.getByRole("radio", { name: "Day" }).boundingBox();
    // The switch sits on the name's row: their boxes share some height.
    expect(Math.min((name?.y ?? 0) + (name?.height ?? 0), (day?.y ?? 0) + (day?.height ?? 0))).toBeGreaterThan(Math.max(name?.y ?? 0, day?.y ?? 0));
    for (const label of ["Work", "Experience", "Toolbox", "GitHub", "LinkedIn", "Email"]) {
      await expect(page.getByRole("banner").getByRole("link", { name: label, exact: false }).first()).toBeVisible();
    }
  });

  test("from 640 px each header and footer column has a small caption, and the footer repeats Manila's time", async ({ page, isMobile }) => {
    test.skip(isMobile, "captions start at 640 px");
    await page.goto("/");
    for (const label of ["Sections", "Contact", "Local time"]) {
      await expect(page.getByRole("banner").getByText(label, { exact: true })).toBeVisible();
    }
    const footer = page.getByRole("contentinfo");
    for (const label of ["Sections", "Elsewhere", "Local time", "Contact"]) {
      await expect(footer.getByText(label, { exact: true })).toBeVisible();
    }
    await expect.poll(async () => (await footer.innerText()).replace(/\s+/g, " ")).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
  });

  // The twitch is CSS, with no JavaScript (docs/specs/lighter-home-page-js.md), so the check is the animation the
  // star's styles name: boop under a mouse, none at rest or with reduced motion.
  test("the star twitches when a mouse reaches the brand link, and stays still with reduced motion", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone has no hover");
    const star = page.getByRole("banner").locator(".boop");
    const animation = () => star.evaluate((element) => getComputedStyle(element).animationName);
    await page.goto("/");
    expect(await animation()).toBe("none");
    await star.hover();
    expect(await animation()).toBe("boop");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await animation()).toBe("none");
  });

  // Two tests where there was one with four claims (T-22, audit SLOP-16).
  test("Day and Night follow the visitor's clock, and a choice pinned on the switch survives a reload", async ({ page }) => {
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    await page.clock.setFixedTime(new Date(2026, 10, 19, 10));
    await page.goto("/");
    expect(await theme()).toBe("day");
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    await page.clock.setFixedTime(new Date(2026, 10, 19, 20));
    await page.reload();
    expect(await theme()).toBe("night");
    await page.getByTitle("Day").click();
    await expect(page.getByRole("radio", { name: "Day" })).toBeChecked();
    await page.reload();
    expect(await theme()).toBe("day");
    await expect(page.getByRole("radio", { name: "Day" })).toBeChecked();
  });

  test("the theme switch is named for what it sets, and Auto says it follows the clock", async ({ page }) => {
    // To a screen reader and in its tooltip (audit UX-8).
    await page.goto("/");
    const group = page.getByRole("group", { name: "Theme" });
    await expect(group.getByRole("radio", { name: "Auto (follows your clock)" })).toBeVisible();
    await expect(group.getByTitle("Auto (follows your clock)")).toBeVisible();
  });

  // A private window can refuse localStorage, and a full one reads but refuses writes (here holding an older Night);
  // the switch kept showing Auto or Night after Day was picked, and the page went back a minute later (audit DEV-2).
  const refusals = {
    blocked: () => Object.defineProperty(window, "localStorage", { get: () => { throw new Error("storage blocked"); } }),
    full: () => {
      localStorage.setItem("hoshinfo-theme", "night");
      Storage.prototype.setItem = Storage.prototype.removeItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    },
  };
  for (const [kind, refuse] of Object.entries(refusals)) {
    test(`with storage ${kind}, the theme switch shows the choice in force, past the minute check`, async ({ page }) => {
      await page.addInitScript(refuse);
      await page.clock.install({ time: new Date(2026, 10, 19, 21) });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("night");
      await page.getByTitle("Day").click();
      await expect(page.getByRole("radio", { name: "Day" })).toBeChecked();
      await page.clock.runFor(61_000);
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("day");
      await expect(page.getByRole("radio", { name: "Day" })).toBeChecked();
    });
  }

  test("a theme picked in one tab turns the page in another tab at once, not at the next minute", async ({ context }) => {
    // The other tab's switch followed the saved choice at once, but its page waited for the minute check (audit DEV-2).
    const [a, b] = [await context.newPage(), await context.newPage()];
    for (const tab of [a, b]) await tab.clock.install({ time: new Date(2026, 10, 19, 10) });
    await a.goto("/");
    await b.goto("/");
    expect(await b.evaluate(() => document.documentElement.dataset.theme)).toBe("day");
    await a.getByTitle("Night").click();
    await expect.poll(() => b.evaluate(() => document.documentElement.dataset.theme)).toBe("night");
    await expect(b.getByRole("radio", { name: "Night" })).toBeChecked();
  });

  test("the theme switch's choice still shows in Windows high contrast", async ({ page, browserName }) => {
    // Forced colours turn the chosen option's fill, its only mark, into the page's own background; only Chromium
    // emulates them. The chosen option must still stand out: a fill unlike the page's, or an outline (audit UX-8).
    test.skip(browserName !== "chromium", "forced colours are emulated in Chromium only");
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/");
    const group = page.getByRole("group", { name: "Theme" });
    const standsOut = await group.locator("label:has(input:checked)").evaluate((label) => {
      const s = getComputedStyle(label);
      const filled = !/rgba\(.*, 0\)$/.test(s.backgroundColor) && s.backgroundColor !== getComputedStyle(document.body).backgroundColor;
      return filled || s.outlineStyle !== "none";
    });
    expect(standsOut, "the chosen option looks like the page around it").toBe(true);
    // Its focus ring takes a system colour too, not the site's gold, which a high-contrast palette may not show. The
    // emulation resolves system colours oddly inside an element that opts out of forced colours, so the check is that
    // the ring is no longer the gold.
    await group.locator("input:checked").focus();
    const ring = await group.locator("label:has(input:checked)").evaluate((label) => {
      const gold = Object.assign(document.createElement("span"), { style: "color: var(--color-star-ink)" });
      label.append(gold);
      const colours = [getComputedStyle(label).outlineColor, getComputedStyle(gold).color];
      gold.remove();
      return colours;
    });
    expect(ring[0], "the focus ring is still the site's gold").not.toBe(ring[1]);
  });

  test("the header shows Manila's time (on a phone, the footer), with no phase beside it", async ({ page, isMobile }) => {
    // Spaces normalised: the time may hold a narrow no-break space before AM or PM.
    const shown = async () => (await page.getByRole(isMobile ? "contentinfo" : "banner").innerText()).replace(/\s+/g, " ");
    const manila = (date: Date) =>
      new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" }).format(date).replace(/\s+/g, " ");
    for (const time of [new Date(2026, 10, 19, 10), new Date(2026, 10, 19, 20)]) {
      await page.clock.setFixedTime(time);
      await page.goto("/");
      await expect.poll(shown).toContain(manila(time));
      expect(await shown()).not.toMatch(/· (Day|Night)/); // the switch shows the theme, not a phase beside the time
    }
  });
});

test("fonts: Roboto Flex alone, served from the site itself (ADR-0007)", async ({ page }) => {
  const google: string[] = [];
  page.on("request", (r) => /fonts\.(googleapis|gstatic)\.com/.test(r.url()) && google.push(r.url()));
  await page.goto("/");
  await scrollThrough(page);
  const families = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map((face) => face.family).join(", ");
  });
  expect(families).toContain("Roboto Flex");
  expect(families).not.toContain("Bodoni");
  expect(families).not.toContain("Geist");
  for (const selector of ["h1", "#work p", "#experience li p", "footer"]) {
    expect(await page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily), selector).toContain("Roboto Flex");
  }
  expect(google).toEqual([]);
});

test("a case study's All projects lands on that project's entry on the home page", async ({ page }) => {
  test.skip(!firstStudy, "no case study");
  const slug = firstStudy.split("/").pop()!;
  await page.goto(firstStudy);
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(new RegExp(`/#${slug}$`));
  // The entry's name in view once the page settles, where the reader left off (audit UX-16).
  await expect
    .poll(async () => {
      // 2 px of slack: WebKit can land a fraction of a pixel above the entry.
      const name = (await page.locator(`[id="${slug}"] h4`).boundingBox())!;
      return name.y >= -2 && name.y + name.height <= page.viewportSize()!.height;
    })
    .toBe(true);
});

test("the Toolbox keeps each project's name whole, wrapping one only when it is wider than its column", async ({ page }) => {
  // "iOne website" broke after "iOne" and read as two items (audit UX-15); a name the editor allows to be long must
  // still stay inside its column.
  /** Each name in the Toolbox's lists: whether it runs past its column, or breaks though it would fit on one line. */
  const check = () =>
    page.locator("#toolbox").evaluate((toolbox) => {
      const names = [...toolbox.querySelectorAll("li p + p > span > span")];
      const problems = names.flatMap((name) => {
        const column = name.closest("p")!.getBoundingClientRect();
        const box = name.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(name);
        const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
        return [
          ...(box.right > column.right + 1 ? [`${name.textContent} runs past its column`] : []),
          ...(lines > 1 && box.width < column.width - 1 ? [`${name.textContent} breaks though it fits`] : []),
        ];
      });
      return { names: names.length, problems };
    });
  for (const width of [360, 375, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const { names, problems } = await check();
    expect(names, `at ${width} px: names found`).toBeGreaterThan(0);
    expect(problems, `at ${width} px`).toEqual([]);
  }
  // A name wider than a phone's column, as the editor allows: it wraps inside its column, and the page does not scroll
  // sideways (a name kept whole at any cost widened its column past the page). The first name is not its list's last,
  // so its box ends with the comma (T-35).
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page.locator("#toolbox li p + p > span > span").first().evaluate((name) => (name.textContent = "A project name that is much, much wider than the column on any phone could ever be,"));
  expect((await check()).problems).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("no line of the Toolbox's lists starts with a comma", async ({ page }) => {
  // ", iOne Helpdesk" opened a line at 375 and 768 px: the line broke between a name's box and the comma after it
  // (T-35).
  for (const width of [360, 375, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const { commas, problems } = await page.locator("#toolbox").evaluate((toolbox) => {
      const lists = [...toolbox.querySelectorAll("li p + p")];
      const problems = lists.flatMap((list) => {
        // Every character but spaces, where it sits; a comma below the one before it opened a new line.
        const chars: { char: string; rect: DOMRect }[] = [];
        const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (let i = 0; i < node.textContent!.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = range.getClientRects()[0];
            if (rect && node.textContent![i].trim()) chars.push({ char: node.textContent![i], rect });
          }
        }
        return chars.some((c, i) => c.char === "," && i > 0 && c.rect.top >= chars[i - 1].rect.bottom - 1) ? [`"${list.textContent}" has a line that starts with a comma`] : [];
      });
      return { commas: lists.filter((list) => list.textContent!.includes(",")).length, problems };
    });
    expect(commas, `at ${width} px: lists with commas found`).toBeGreaterThan(0);
    expect(problems, `at ${width} px`).toEqual([]);
  }
});

test("on a phone the Toolbox sets its groups two to a row", async ({ page }) => {
  // One group to a row made the Toolbox 1,406 px tall at 375 px (docs/specs/portfolio-ideas.md, idea 10); 360 px is
  // the narrowest phone the page checks load. Below about 336 px, such as 320 px, each group takes a row again.
  for (const width of [360, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const tops = await page.locator("#toolbox h3").evaluateAll((groups) => groups.map((g) => Math.round(g.getBoundingClientRect().top)));
    expect(tops.length, `at ${width} px: groups found`).toBeGreaterThan(1);
    expect(tops[1], `at ${width} px: the second group beside the first`).toBe(tops[0]);
  }
});

test("the footer's second column is right-aligned beside the links, and under them keeps their left edge", async ({ page }) => {
  // Under the links, a right-aligned column zig-zagged (audit UX-16); the columns share a row from about 540 px, below
  // the sm breakpoint, so the alignment follows where the row wraps, not a breakpoint.
  for (const width of [375, 600, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const nav = (await page.locator("footer nav").boundingBox())!;
    const column = (await page.locator('footer div:has(> a[href^="mailto:"])').boundingBox())!;
    const email = (await page.locator('footer a[href^="mailto:"]').boundingBox())!;
    const link = (await page.locator("footer nav a").first().boundingBox())!;
    if (column.x >= nav.x + nav.width) expect(Math.abs(email.x + email.width - (column.x + column.width)), `${width}: beside`).toBeLessThanOrEqual(1);
    else expect(Math.abs(email.x - link.x), `${width}: under`).toBeLessThanOrEqual(1);
  }
});

test("case studies: the way back leads to the project's entry on the home page, and the text is in Roboto Flex", async ({ page }) => {
  test.skip(!firstStudy, "no case study");
  await page.goto(firstStudy);
  // Back to the project the reader came from on the home page, not the top of Selected work (audit UX-16).
  await expect(page.getByRole("link", { name: "All projects" })).toHaveAttribute("href", `/#${firstStudy.split("/").pop()}`);
  const family = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await family("h1")).toContain("Roboto Flex");
  expect(await family("main header p")).toContain("Roboto Flex");
});

test("case studies: each screenshot in Screens shows its phone version in the corner", async ({ page }) => {
  const project = projectWith((p) => shotsOf(p, "desktop").some((s) => s.phone));
  test.skip(!project, "no case study has a desktop screenshot with its phone version");
  const phones = shotsOf(project!, "desktop").filter((s) => s.phone).length;
  await page.goto(`/projects/${project!.slug}`);
  await scrollThrough(page);
  const closer = page.locator("section", { has: page.getByRole("heading", { name: "Screens", exact: true }) });
  // The inset is a second view of the page its desktop screen already describes, so it says nothing: a screen reader
  // hears each figure's screen once, then its caption (audit UX-10).
  const insets = closer.locator('figure img[alt=""]');
  await expect(insets).toHaveCount(phones);
  for (const inset of await insets.all()) await expect(inset).toBeVisible();
  await expect(closer.getByRole("img", { name: /, on a phone$/ })).toHaveCount(0);
});

test.describe("case study in the home page's language", () => {
  test("from 1280 px each section's label sits left of its content, as on the home page", async ({ page, isMobile }) => {
    test.skip(isMobile, "on a phone the label sits above its content");
    // A case study with Screens if there is one; only that section depends on it.
    const project = projectWith((p) => shotsOf(p, "desktop").length > 0) ?? projects[0];
    test.skip(!project, "no case study");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/projects/${project!.slug}`);
    const closer = shotsOf(project!, "desktop").length > 0 ? ["closer"] : [];
    for (const id of ["overview", ...closer, "phones", ...(projects.length > 1 ? ["next"] : [])]) {
      const label = await page.locator(`#${id}-title`).boundingBox();
      const content = await page.locator(`#${id} > div`).last().boundingBox();
      expect(label!.x + label!.width, `${id}: the label ends before its content starts`).toBeLessThan(content!.x);
    }
  });

  test("the top has its labels and the cover on its tint; Live site and Code are text links", async ({ page }) => {
    // A case study with a live site if there is one; only the Live link depends on it.
    const project = projectWith((p) => Boolean(p.live)) ?? projects[0];
    test.skip(!project, "no case study");
    await page.goto(`/projects/${project!.slug}`);
    // The labels, from the file: up to three tools, then Live (T-22, audit EGM-CD-8); no "Personal" chip (unslop audit).
    await expect(page.locator("main header").getByRole("list", { name: "Labels" }).getByRole("listitem")).toHaveText([
      ...(project!.stack ?? []).slice(0, 3),
      ...(project!.live ? ["Live"] : []),
    ]);
    await expect(page.locator('main figure [style*="--tint-"]').first()).toBeVisible();
    // The cover is still fetched first, as the page's largest paint: preloaded, or eager with a high fetch priority.
    const fetchedFirst = await page.evaluate((src) => {
      const preloaded = [...document.querySelectorAll('link[rel="preload"][as="image"]')].some((link) =>
        (link.getAttribute("imagesrcset") ?? link.getAttribute("href") ?? "").includes(encodeURIComponent(src)),
      );
      const img = document.querySelector("main figure img");
      return preloaded || (img?.getAttribute("fetchpriority") === "high" && img.getAttribute("loading") !== "lazy");
    }, project!.cover.image);
    expect(fetchedFirst, "the cover is preloaded or fetched with high priority").toBe(true);
    const overview = page.locator("#overview");
    for (const name of [...(project!.live ? [/^Live site/] : []), /^Code/]) {
      const link = overview.getByRole("link", { name });
      await expect(link).toHaveAttribute("href", /^https:\/\//);
      expect(await link.evaluate((el) => getComputedStyle(el).borderRadius)).toBe("0px"); // not a pill
    }
    await expect(overview.getByRole("list", { name: "Built with" }).getByRole("listitem")).toHaveText(project!.stack ?? []);
  });

  test("a case study shows its facts under the tagline, each number found in its fact sheet", async ({ page }) => {
    // The proof first (docs/specs/portfolio-ideas.md, idea 1). Every number on the site has its source in docs/facts/
    // (docs/CONTEXT.md section 8), so a fact whose number its project's sheet never mentions fails here.
    for (const { slug, facts = [] } of projects) {
      // Read only when the project lists facts: a project added in the live editor may not have a sheet yet.
      // Its numbers as written, commas aside; a value is compared whole, so "1.5" does not pass on "105".
      const sheet = new Set(facts.length > 0 ? fs.readFileSync(`docs/facts/${slug}.md`, "utf8").replaceAll(",", "").match(/\d+(?:\.\d+)?/g) : []);
      for (const { value, label } of facts) {
        expect(sheet.has(value.replaceAll(",", "")), `content/projects/${slug}.json: "${value} ${label}" is not in docs/facts/${slug}.md`).toBe(true);
      }
      await page.goto(`/projects/${slug}`);
      const list = page.locator("main header dl");
      if (facts.length === 0) {
        await expect(list, slug).toHaveCount(0);
        continue;
      }
      await expect(list.locator("dd"), slug).toHaveText(facts.map((f) => f.value));
      await expect(list.locator("dt"), slug).toHaveText(facts.map((f) => f.label));
    }
  });

  test("a case study's On this page lists its sections in order, and each link lands on its section", async ({ page }) => {
    // docs/specs/last-portfolio-ideas.md, idea 2: every section from Overview on, but not Next project, which leads away.
    for (const { slug } of projects) {
      await page.goto(`/projects/${slug}`);
      const sections = await page.locator("main section[id]").evaluateAll((all) =>
        all.filter((s) => s.id !== "next").map((s) => ({ id: s.id, label: s.querySelector("h2")!.textContent!.trim() })),
      );
      const list = page.getByRole("navigation", { name: "On this page" });
      const links = list.getByRole("link");
      await expect(links, slug).toHaveText(sections.map((s) => s.label));
      for (const [i, { id }] of sections.entries()) await expect(links.nth(i), slug).toHaveAttribute("href", `#${id}`);
      // The last one, the farthest from the list.
      const last = sections.at(-1)!;
      await links.last().click();
      await expect(page.locator(`#${last.id}-title`), slug).toBeInViewport();
    }
  });

  test("a Decisions item links its decision record when its file names one", async ({ page }) => {
    // docs/specs/last-portfolio-ideas.md, idea 8; the content check holds each address to its own repository and a commit.
    for (const { slug, build = [] } of projects) {
      const linked = build.filter((item) => item.record);
      await page.goto(`/projects/${slug}`);
      const decisions = page.locator("#build");
      await expect(decisions.getByRole("link"), slug).toHaveCount(linked.length);
      for (const { title, record } of linked) {
        const link = decisions.getByRole("link", { name: `Decision record for ${title} (opens in a new tab)`, exact: true });
        await expect(link, `${slug}: ${title}`).toHaveAttribute("href", record!);
        await expect(link, `${slug}: ${title}`).toHaveAttribute("target", "_blank");
      }
    }
  });

  test("every case study links its live site, if it has one, and its code, as its file says", async ({ page }) => {
    for (const { slug, live, code } of projects) {
      await page.goto(`/projects/${slug}`);
      const overview = page.locator("#overview");
      const liveLink = overview.getByRole("link", { name: /^Live site/ });
      if (live) await expect(liveLink, slug).toHaveAttribute("href", live);
      else await expect(liveLink, slug).toHaveCount(0);
      await expect(overview.getByRole("link", { name: /^Code/ }), slug).toHaveAttribute("href", code);
    }
  });

  test("My role, The problem and Outcome show only once written in the editor", async ({ page }) => {
    for (const file of fs.readdirSync("content/projects").filter((f) => f.endsWith(".json"))) {
      const project = JSON.parse(fs.readFileSync(`content/projects/${file}`, "utf8"));
      await page.goto(`/projects/${file.slice(0, -".json".length)}`);
      for (const [field, label] of [["role", "My role"], ["problem", "The problem"], ["outcome", "Outcome and what I learned"]]) {
        const heading = page.getByRole("heading", { level: 2, name: label, exact: true });
        await expect(heading, `${file}: ${field}`).toHaveCount(String(project[field] ?? "").trim() ? 1 : 0);
      }
    }
  });

  test("On a phone: each phone beside its caption, two across from 640 px", async ({ page, isMobile }) => {
    test.skip(isMobile, "the test sets its own width");
    // The row holds the main phone screenshot, then the gallery's phone ones.
    const project = projectWith((p) => shotsOf(p, "phone").length >= 1);
    test.skip(!project, "no case study has a second phone screenshot");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/projects/${project!.slug}`);
    const figures = page.locator("#phones figure");
    const first = await figures.nth(0).boundingBox();
    const second = await figures.nth(1).boundingBox();
    expect(Math.round(second!.y)).toBe(Math.round(first!.y)); // side by side
    // The row is full: the second phone ends where the section's content ends (T-22, audit EGM-CD-4).
    const content = await page.locator("#phones > div").last().boundingBox();
    expect(Math.abs(second!.x + second!.width - (content!.x + content!.width))).toBeLessThanOrEqual(2);
    const image = await figures.nth(0).locator("img").boundingBox();
    const caption = await figures.nth(0).locator("figcaption").boundingBox();
    expect(caption!.x).toBeGreaterThan(image!.x + image!.width); // the caption beside its phone
    await page.setViewportSize({ width: 640, height: 800 }); // still two across from 640 px
    expect(Math.round((await figures.nth(1).boundingBox())!.y)).toBe(Math.round((await figures.nth(0).boundingBox())!.y));
  });
});

test("case studies show How it fits together: the file's tiers in order, and a part with its technical name", async ({ page }) => {
  const project = projectWith((p) => (p.architecture ?? []).length > 0);
  test.skip(!project, "no case study has a diagram");
  await page.goto(`/projects/${project!.slug}`);
  const diagram = page.locator("section[aria-labelledby=architecture-title]");
  await expect(diagram.getByRole("heading", { level: 2 })).toHaveText("How it fits together");
  // The tier numbers are hidden from screen readers, so the headings' names are the words alone.
  const tiers = diagram.getByRole("heading", { level: 3 });
  const expected = project!.architecture!.map((tier) => tier.label);
  await expect(tiers).toHaveCount(expected.length);
  for (const [i, name] of expected.entries()) await expect(tiers.nth(i)).toHaveAccessibleName(name);
  const part = project!.architecture!.flatMap((tier) => tier.nodes ?? []).find((node) => node.tech);
  if (part) {
    await expect(diagram.getByText(part.name, { exact: true }).first()).toBeVisible();
    // The technical name, small, after a "Uses" that only screen readers hear; matched whole, so a part's
    // description that mentions the name cannot stand in for it.
    await expect(diagram.getByText(`Uses ${part.tech}`, { exact: true }).first()).toBeVisible();
  }
});

test.describe("hero", () => {
  test("one headline, three lines at most from 1280 px, and nothing under it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveText(`${site.headline} ${site.headlineEmphasis}`);
    const lines = await h1.evaluate((el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
    expect(lines).toBeLessThanOrEqual(3.05);
    await expect(page.locator("h1 + *")).toHaveCount(0);
    await expect(page.locator("section:has(h1)").getByRole("link")).toHaveCount(0);
    // The band is tall enough for the whole moon: no flat cut along its lower edge.
    const band = await page.locator("section:has(h1)").boundingBox();
    const moon = await page.locator("section:has(h1) img").boundingBox();
    expect((moon?.y ?? 0) + (moon?.height ?? 0)).toBeLessThanOrEqual((band?.y ?? 0) + (band?.height ?? 0));
  });

  test("a laptop window's first screen reaches the work below the band, with most of the moon in view", async ({ page, isMobile }) => {
    test.skip(isMobile, "the test sets its own sizes");
    // From 1024 px the band fits the window and the hero is tighter, so the first screen shows what the owner builds,
    // not only who they are (docs/specs/band-height.md, approach C; audit F-07). The windows are common laptop screens
    // less about 128 px of browser bars and taskbar. The first project's name starts in view from 1440x772; how far
    // depends on the intro line's length, which the editor sets.
    for (const [width, height, name] of [[1280, 672, false], [1366, 640, false], [1440, 772, true], [1536, 736, true]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const label = (await page.locator("#work-title").boundingBox())!;
      expect(label.y, `${width}x${height}: the Selected work label`).toBeLessThan(height);
      if (name) expect((await page.locator("#work article h4").first().boundingBox())!.y, `${width}x${height}: the first project's name`).toBeLessThan(height);
      // The moon stays a moon: at least 200 px wide, most of it on the page, and whole inside the band (the last holds
      // by construction from 1024 px, as its box is the band's height less its offsets; checked all the same).
      const band = (await page.locator("section:has(h1)").boundingBox())!;
      const moon = (await page.locator("section:has(h1) img").boundingBox())!;
      const pageWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(moon.width, `${width}x${height}: the moon's width`).toBeGreaterThanOrEqual(200);
      expect(pageWidth - moon.x, `${width}x${height}: the moon on screen`).toBeGreaterThanOrEqual(moon.width * 0.7);
      expect(moon.y + moon.height, `${width}x${height}: the moon's lower edge`).toBeLessThanOrEqual(band.y + band.height);
    }
  });

  test("on a monitor wider than the page the moon stays beside the headline, and the footer's rule stops at the column", async ({ page, isMobile }) => {
    test.skip(isMobile, "the test sets its own sizes");
    // The moon follows the page's column (88rem), not the window: before audit UX-6 the gap from the headline's last
    // letter to the moon grew from about 210 px at 1280 to 870 px at 2560.
    for (const width of [1280, 1920, 2560]) {
      await page.setViewportSize({ width, height: 1080 });
      await page.goto("/");
      const textEnd = await page.locator("h1").evaluate((h1) => {
        const range = document.createRange();
        range.selectNodeContents(h1);
        return Math.max(...[...range.getClientRects()].map((rect) => rect.right));
      });
      const moon = (await page.locator("section:has(h1) img").boundingBox())!;
      expect(moon.x - textEnd, `${width} px: from the headline to the moon`).toBeLessThan(400);
      // The footer's top rule is drawn by the box above its name, inside the column, not by the footer itself.
      const footer = page.getByRole("contentinfo");
      expect(await footer.evaluate((el) => getComputedStyle(el).borderTopWidth), `${width} px: the footer's own border`).toBe("0px");
      const rule = (await footer.locator(".border-t").first().boundingBox())!;
      const name = (await footer.locator("p[aria-hidden]").first().boundingBox())!;
      expect(rule.y, `${width} px: the rule above the name`).toBeLessThanOrEqual(name.y);
      expect(rule.width, `${width} px: the footer's top rule`).toBeLessThanOrEqual(88 * 16);
    }
  });

  test("the headline and a case study's top settle in by moving, never hidden, so they count as painted at once", async ({ page }) => {
    // Chrome counts an element towards the largest paint only once it is visible: a fade from transparent
    // delayed the home page's by about 0.85 s on a slow phone (T-20, audit F-02). Every animation is held at
    // its first frame; then each element that settles in, and the page's largest parts, must be visible with
    // their ancestors (checkVisibility counts an ancestor at opacity 0).
    const tops = { "/": ["h1"], ...(firstStudy ? { [firstStudy]: ["h1", "main figure"] } : {}) };
    for (const [path, largest] of Object.entries(tops)) {
      await page.goto(path);
      const first = await page.evaluate((largest) => {
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = 0;
        }
        const rising = [...document.querySelectorAll(".rise")];
        const checked = [...rising, ...largest.map((s) => document.querySelector(s))];
        return {
          rising: rising.length,
          still: rising.filter((el) => el.getAnimations().length === 0).length,
          hidden: checked.filter((el) => !el?.checkVisibility({ opacityProperty: true })).map((el) => el?.outerHTML.slice(0, 60)),
        };
      }, largest);
      expect(first.rising, `${path} has parts that settle in`).toBeGreaterThan(0);
      expect(first.still, `${path}: every part that settles in animates`).toBe(0);
      expect(first.hidden, `${path} at its first frame`).toEqual([]);
    }
  });

  test("the header and hero keep the Night palette with Day picked; the sections below follow Day", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("hoshinfo-theme", "day"));
    await page.goto("/");
    const style = (selector: string, property: "backgroundColor" | "color") =>
      page.locator(selector).first().evaluate((el, p) => getComputedStyle(el)[p], property);
    const navy = "rgb(11, 16, 32)"; // the band's own deeper navy (globals.css), in both themes
    expect(await style("header", "backgroundColor")).toBe(navy);
    expect(await style("section:has(h1)", "backgroundColor")).toBe(navy);
    expect(await style("section:has(h1)", "color")).toBe("rgb(238, 240, 247)"); // Night ink
    expect(await style("body", "backgroundColor")).toBe("rgb(239, 230, 216)"); // Day cream
    expect(await style("#experience", "color")).toBe("rgb(43, 29, 20)"); // Day ink
  });

  test("the band holds at the top while the sections scroll up over it; with reduced motion it scrolls away", async ({ page }) => {
    await page.goto("/");
    const band = page.locator("section:has(h1)");
    const header = (await page.getByRole("banner").boundingBox())?.height ?? 0;
    const height = (await band.boundingBox())?.height ?? 0;
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), header + height / 2);
    expect(Math.round((await band.boundingBox())?.y ?? -1)).toBe(0);
    // Three quarters down the held band, the page's own ground (.paper) is what shows.
    const over = await page.evaluate((y) => document.elementFromPoint(innerWidth / 2, y)?.closest(".paper") !== null, height * 0.75);
    expect(over).toBe(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await band.boundingBox())?.y ?? 0).toBeLessThan(-height / 4);
  });

  test("in Night the band is a deeper navy than the sections below, so it still stands apart", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("hoshinfo-theme", "night"));
    await page.goto("/");
    const background = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await background("section:has(h1)")).toBe("rgb(11, 16, 32)");
    expect(await background("body")).toBe("rgb(20, 27, 46)"); // Night's page
  });
});

// Apple's aim for small text is 7:1, above WCAG AA's 4.5:1; the 12 to 18 px muted lines meet it by day (F-3).
test("Day's muted text reaches 7:1 on the cream page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("hoshinfo-theme", "day"));
  await page.goto("/");
  const ratio = await page.evaluate(() => {
    const rgb = (el: Element, p: "color" | "backgroundColor") => getComputedStyle(el)[p].match(/\d+/g)!.slice(0, 3).map(Number);
    const lum = ([r, g, b]: number[]) => {
      const [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * R + 0.7152 * G + 0.0722 * B;
    };
    const text = lum(rgb(document.querySelector("#work > div > p")!, "color"));
    const ground = lum(rgb(document.body, "backgroundColor"));
    return (Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(7);
});

// Selected text in the site's gold rather than the browser's colours (docs/specs/portfolio-ideas.md, idea 15). Measured
// on the painted pixels: WebKit paints an opaque ::selection ground see-through, which getComputedStyle does not show.
test("selected text reaches 4.5:1 in Day and Night", async ({ page, isMobile }) => {
  test.skip(isMobile, "iOS draws its own selection, which a screenshot of the page does not show");
  /** The commonest colour in a screenshot: a line's ground, as its glyphs cover far less of it. */
  const commonest = (png: Buffer) =>
    page.evaluate(async (src) => {
      const img = new Image();
      img.src = `data:image/png;base64,${src}`;
      await img.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width: img.naturalWidth, height: img.naturalHeight });
      const context = canvas.getContext("2d")!;
      context.drawImage(img, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const counts = new Map<string, number>();
      for (let i = 0; i < data.length; i += 4) {
        const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return [...counts].sort((a, b) => b[1] - a[1])[0][0];
    }, png.toString("base64"));
  const lum = (rgb: string) => {
    const [R, G, B] = rgb.split(",").map((v) => (+v / 255 <= 0.04045 ? +v / 255 / 12.92 : ((+v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  await page.goto("/");
  for (const theme of ["day", "night"]) {
    await page.evaluate((t) => localStorage.setItem("hoshinfo-theme", t), theme);
    await page.reload();
    const line = page.locator("#work > div > p");
    await line.scrollIntoViewIfNeeded();
    // The text's first line, in the viewport's coordinates, shot before and after the text is selected.
    const clip = await line.evaluate((p) => {
      const range = document.createRange();
      range.selectNodeContents(p);
      const { x, y, width, height } = range.getClientRects()[0];
      return { x, y, width, height };
    });
    const before = await commonest(await page.screenshot({ clip }));
    await line.evaluate((p) => getSelection()!.selectAllChildren(p));
    // Shot again until the selection is painted: under load WebKit's first shot can come before its repaint (6 of 12
    // runs at six workers, 2026-12-09).
    let ground = before;
    await expect
      .poll(async () => (ground = await commonest(await page.screenshot({ clip }))), { message: `${theme}: the selection paints a ground of its own` })
      .not.toBe(before);
    const text = await line.evaluate((p) => getComputedStyle(p, "::selection").color.match(/\d+/g)!.slice(0, 3).join(","));
    const [t, g] = [lum(text), lum(ground)];
    expect((Math.max(t, g) + 0.05) / (Math.min(t, g) + 0.05), `${theme}: text ${text} on a painted ground of ${ground}`).toBeGreaterThanOrEqual(4.5);
  }
});

test("the footer's name is one line, nearly edge to edge until it reaches 64 px, never past its container", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const name = await page.evaluate(() => {
    const p = document.querySelector("footer p[aria-hidden]")!;
    const range = document.createRange();
    range.selectNodeContents(p);
    const lineHeight = parseFloat(getComputedStyle(p).fontSize) * 0.95;
    const rows: { mid: number; left: number; right: number }[] = [];
    for (const r of range.getClientRects()) {
      const mid = (r.top + r.bottom) / 2;
      const row = rows.find((x) => Math.abs(x.mid - mid) < lineHeight / 2);
      if (row) Object.assign(row, { left: Math.min(row.left, r.left), right: Math.max(row.right, r.right) });
      else rows.push({ mid, left: r.left, right: r.right });
    }
    const container = p.parentElement!.getBoundingClientRect();
    const share = Math.max(...rows.map((r) => r.right - r.left)) / container.width;
    return { lines: rows.length, share, fontSize: parseFloat(getComputedStyle(p).fontSize) };
  });
  expect(name.lines).toBe(1);
  // Below the 64 px cap it fills its container; at the cap it is centred and narrower (site-footer.tsx).
  if (name.fontSize < 64) expect(name.share).toBeGreaterThanOrEqual(0.93);
  else expect(name.fontSize).toBe(64);
  expect(name.share).toBeLessThanOrEqual(1);
});

test("a case study ends with the next one as its cover, with room above the footer", async ({ page }) => {
  test.skip(projects.length < 2, "one case study has no next one");
  await page.goto(firstStudy);
  const next = page.getByRole("link", { name: /^Next project: / });
  await expect(next).toHaveAttribute("href", new RegExp(`^/projects/(?!${projects[0].slug}$)`));
  await expect(next.locator('[style*="--tint-"] img').first()).toBeAttached(); // its cover, screen on its backdrop
  const end = await next.boundingBox(); // the room is between its cover and the footer
  const footer = await page.locator("footer").boundingBox();
  expect((footer?.y ?? 0) - ((end?.y ?? 0) + (end?.height ?? 0))).toBeGreaterThanOrEqual(48);
});

test("paragraphs use text-wrap: pretty where the browser supports it", async ({ page }) => {
  await page.goto("/");
  const wrap = await page.evaluate(() =>
    CSS.supports("text-wrap", "pretty") ? getComputedStyle(document.querySelector("main p")!).textWrapStyle : "unsupported",
  );
  test.skip(wrap === "unsupported", "this browser has no text-wrap: pretty");
  expect(wrap).toBe("pretty");
});

test("light text on navy takes a slightly lower grade: all of Night, and the band in Day; dark text on cream none", async ({ page }) => {
  const settings = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontVariationSettings);
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("hoshinfo-theme", "day"));
  await page.reload();
  expect(await settings("#experience p")).toBe("normal");
  expect(await settings("section:has(h1) p")).toContain('"GRAD" -25');
  await page.evaluate(() => localStorage.setItem("hoshinfo-theme", "night"));
  await page.reload();
  expect(await settings("#experience p")).toContain('"GRAD" -25');
  const brand = await settings("header .wdth-140"); // a width utility keeps the grade beside its width
  expect(brand).toContain('"wdth" 140');
  expect(brand).toContain('"GRAD" -25');
});

test.describe("covers and labels", () => {
  test("from 1280 px a section's label stays in view while its content scrolls past", async ({ page, isMobile }) => {
    test.skip(isMobile, "on a phone the label sits above its content");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const work = await page.locator("#work").boundingBox();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), (work?.y ?? 0) + (work?.height ?? 0) / 2);
    const label = await page.locator("#work-title").boundingBox();
    expect(label?.y ?? -1).toBeGreaterThanOrEqual(0);
    expect(label?.y ?? 1000).toBeLessThan(100);
    // The case study's labels stay in view the same way (T-22, audit EGM-CD-8).
    const project = projectWith((p) => shotsOf(p, "desktop").length > 0);
    if (!project) return;
    await page.goto(`/projects/${project.slug}`);
    const closer = await page.locator("#closer").boundingBox();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), (closer?.y ?? 0) + (closer?.height ?? 0) / 2);
    const closerLabel = await page.locator("#closer-title").boundingBox();
    expect(closerLabel?.y ?? -1).toBeGreaterThanOrEqual(0);
    expect(closerLabel?.y ?? 1000).toBeLessThan(100);
  });

  test("below 640 px a cover with a phone screen shows that screen alone; wider, the desktop one with the phone over its corner", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "the test sets its own widths");
    const project = projectWith((p) => Boolean(p.cover.phone));
    test.skip(!project, "no cover has a phone screen");
    const main = page.locator(`[id="${project!.slug}"] picture img`);
    const inset = page.locator(`[id="${project!.slug}"] picture + img`);
    const shown = () => main.evaluate((img: HTMLImageElement) => decodeURIComponent(img.currentSrc));
    const fetched: string[] = [];
    page.on("request", (request) => fetched.push(decodeURIComponent(request.url())));
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await main.scrollIntoViewIfNeeded();
    await expect.poll(shown).toContain(project!.cover.phone!);
    await expect(inset).toBeHidden();
    // Only that file is fetched, not the desktop screen as well (T-22, audit EGM-CD-7).
    expect(fetched.filter((url) => url.includes(project!.cover.image))).toEqual([]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(shown).toContain(project!.cover.image);
    await expect(inset).toBeVisible();
  });

  test("each cover's backdrop is its project's own colour from its file, wherever it sits on the page", async ({ page }) => {
    await page.goto("/");
    for (const dir of ["content/projects", "content/work"]) {
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
        // The colour the reader picks: an unknown or missing one falls back to slate on purpose (T-22, audit QA-9).
        const tint = tintOf(json(`${dir}/${file}`).tint);
        const slug = file.slice(0, -".json".length);
        const [shown, expected] = await page.locator(`[id="${slug}"] [style*="--tint-"]`).evaluate(
          (el, name) => [getComputedStyle(el).backgroundColor, el.style.background.includes(`--tint-${name})`)],
          tint,
        );
        expect(expected, `${file}: its cover uses --tint-${tint}`).toBe(true);
        expect(shown, `${file}: the backdrop is painted`).not.toBe("rgba(0, 0, 0, 0)");
      }
    }
  });

  test("in Night the covers' screens are dimmed a little and edged in light; by day they are left alone", async ({ page }) => {
    const look = () =>
      page.locator("#work .cover-shot").first().evaluate((el) => {
        const style = getComputedStyle(el);
        return { filter: style.filter, outline: style.outlineStyle };
      });
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("hoshinfo-theme", "day"));
    await page.reload();
    expect(await look()).toEqual({ filter: "none", outline: "none" });
    await page.evaluate(() => localStorage.setItem("hoshinfo-theme", "night"));
    await page.reload();
    expect(await look()).toEqual({ filter: "brightness(0.88)", outline: "solid" });
  });
});

test("selected work: the iOne projects first, then mine, each with its links", async ({ page }) => {
  await page.goto("/");
  const work = page.locator("#work");
  // One group per company, in content order (src/content/index.ts: order, then name), then the owner's own.
  // Both lists come from the files, so an entry added in the editor (a commit straight to main) passes.
  type Entry = { company?: string; order: number; name: string };
  const read = (dir: string) =>
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith(".json"))
      .map((file): Entry => JSON.parse(fs.readFileSync(`${dir}/${file}`, "utf8")))
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  const companyWork = read("content/work");
  const companies = [...new Set(companyWork.map((item) => item.company))];
  await expect(work.getByRole("heading", { level: 3 })).toHaveText([...companies.map((c) => `At ${c}`), "My own products"]);
  await expect(work.getByRole("heading", { level: 4 })).toHaveText([
    ...companies.flatMap((c) => companyWork.filter((item) => item.company === c).map((item) => item.name)),
    ...read("content/projects").map((item) => item.name),
  ]);
  for (const { slug, name } of projects) {
    const item = work.locator(`[id="${slug}"]`);
    // Named for its project, as a screen reader's list of links reads it (audit UX-9).
    await expect(item.getByRole("link", { name: `Case study: ${name}`, exact: true })).toHaveAttribute("href", `/projects/${slug}`);
    await expect(item.getByRole("link", { name: /case study$/ }).first()).toHaveAttribute("href", `/projects/${slug}`); // the cover
  }
  // Every entry: its Live site link from its file (or none), and its labels: up to three tools from the stack, the
  // kind and Live being said by the group and the link (audit SLOP-4); the kind still decides the private-code line.
  const entries = [
    ...projects.map((p) => ({ ...p, kind: "Personal" })),
    ...fs
      .readdirSync("content/work")
      .filter((f) => f.endsWith(".json"))
      .map((f) => {
        const item = json(`content/work/${f}`);
        return { ...item, slug: f.slice(0, -".json".length), kind: item.company };
      }),
  ];
  for (const { slug, name, kind, stack = [], live } of entries) {
    const item = work.locator(`[id="${slug}"]`);
    const liveLink = item.getByRole("link", { name: `Live site: ${name} (opens in a new tab)`, exact: true });
    if (live) await expect(liveLink, `${slug}: Live`).toHaveAttribute("href", live);
    else await expect(liveLink, `${slug}: no Live link`).toHaveCount(0);
    if (kind !== "Personal") await expect(item).toContainText("Company code, kept private");
    const labels = item.getByRole("list", { name: "Labels" }).getByRole("listitem");
    await expect(labels).toHaveText(stack.slice(0, 3)); // the group says whose, the Live site link says live (SLOP-4)
  }
  // Links to the old Projects section (/#projects) still land on Selected work.
  await page.goto("/#projects");
  await expect(work).toBeInViewport();
});

test("home sections: the label on the left from 1280 px, one column at 375 px", async ({ page }) => {
  const box = async (selector: string) => {
    const found = await page.locator(selector).first().boundingBox();
    if (!found) throw new Error(`${selector} is not on screen`);
    return found;
  };
  for (const [width, beside] of [[1280, true], [375, false]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    for (const id of ["work", "experience", "toolbox"]) {
      const label = await box(`#${id} h2`);
      const content = await box(`#${id} > div:nth-child(2)`);
      if (beside) expect(content.x, `${id} at ${width}px`).toBeGreaterThan(label.x + label.width);
      else expect(content.y, `${id} at ${width}px`).toBeGreaterThan(label.y + label.height);
    }
  }
  // Experience's line: the earliest year to the latest, or Now, from the periods in content/experience.json (careerSpan).
  await expect(page.locator("#experience > div:first-child > p")).toHaveText(/^\d{4} - (\d{4}|now|present)$/i); // careerSpan takes Now or Present
});

test("contact: the footer holds the page's one email link, the year and the moon's credit", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 19, 10));
  for (const path of pages.slice(0, 2)) {
    await page.goto(path);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
    const footer = page.locator("footer#contact");
    const mail = footer.locator('a[href^="mailto:"]');
    await expect(mail).toHaveAttribute("href", /^mailto:[^@\s]+@[^@\s]+\.\w+$/);
    expect(`mailto:${(await mail.innerText()).trim()}`).toBe(await mail.getAttribute("href")); // shown as the address
    await expect(footer).toContainText(`© 2026 ${site.name}`); // filled in after hydration, never at build time
    await expect(footer).toContainText("Moon: NASA's Scientific Visualization Studio");
  }
});

test("the footer's Copy button puts the email address on the clipboard and says so", async ({ page }) => {
  // docs/specs/last-portfolio-ideas.md, idea 14. The clipboard is stood in for, so every browser can read back what was
  // written, and the test can make it refuse.
  await page.addInitScript(() => {
    const own = window as unknown as { copied: string[]; refuse: boolean };
    own.copied = [];
    own.refuse = false;
    const writeText = async (text: string) => {
      if (own.refuse) throw new DOMException("Refused", "NotAllowedError");
      own.copied.push(text);
    };
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  });
  // A paused clock, moved on by hand, so the two seconds are exact.
  await page.clock.install({ time: new Date(2026, 10, 19, 10) });
  await page.goto("/");
  await page.clock.pauseAt(new Date(2026, 10, 19, 10, 0, 30));
  const footer = page.locator("footer#contact");
  const button = footer.getByRole("button", { name: "Copy email address" });
  const status = footer.getByRole("status");
  await button.click();
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied)).toEqual([site.email]);
  await expect(status).toHaveText("Copied");
  // A second copy before the first message ends says so again, for its own two seconds.
  await page.clock.runFor(1800);
  await button.click();
  await expect(status).toHaveText("Copied");
  await page.clock.runFor(1000);
  await expect(status).toHaveText("Copied");
  await page.clock.runFor(1500);
  await expect(status).toHaveText(""); // gone again after two seconds
  await page.evaluate(() => ((window as unknown as { refuse: boolean }).refuse = true));
  await button.click();
  await expect(status).toHaveText("Could not copy");
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1); // the email link stays the page's one
});

test("without a clipboard the footer shows no Copy button", async ({ page }) => {
  // A button that could do nothing is never shown: before the page runs JavaScript, or where the browser has no
  // clipboard, such as a page served over plain http to a phone on the same network.
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }));
  await page.goto("/");
  await expect(page.locator("footer#contact")).toContainText(/© \d{4}/); // hydrated: the year is filled in
  await expect(page.locator("footer#contact").getByRole("button", { name: "Copy email address" })).toHaveCount(0);
});

test("text links take the gold ink under a mouse, and the footer's links are in sentence case, as in the header", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone has no hover");
  await page.goto("/");
  // Every link with the gold underline changes on hover, as its neighbours do (audit UX-7); Case study is the first.
  const link = page.getByRole("link", { name: /^Case study:/ }).first();
  const color = () => link.evaluate((el) => getComputedStyle(el).color);
  const still = await color();
  await link.hover();
  await expect.poll(color).not.toBe(still);
  // The footer's links are in sentence case (audit UX-14).
  const links = page.getByRole("contentinfo").getByRole("navigation").getByRole("link");
  await expect(links.first()).toBeVisible();
  for (const each of await links.all()) expect(await each.evaluate((el) => getComputedStyle(el).textTransform)).toBe("none");
});

test("nothing is set in caps but the two wordmarks: the captions and section labels are in sentence case", async ({ page }) => {
  // Caps with wide tracking over every caption read as a template (unslop audit, 2026-12-14).
  for (const path of [...pages, "/projects/no-such-project"]) {
    await page.goto(path);
    const caps = await page.evaluate(() =>
      [...document.querySelectorAll("body *")]
        .filter((el) => getComputedStyle(el).textTransform === "uppercase")
        .filter((el) => getComputedStyle(el.parentElement!).textTransform !== "uppercase")
        .map((el) => el.textContent?.trim()),
    );
    expect(caps, path).toEqual([site.brand, site.name]);
  }
});

test("back to top: a round button once the header is out of view, which brings the header back", async ({ page }) => {
  for (const path of pages.slice(0, 2)) {
    await page.goto(path);
    const button = page.getByRole("link", { name: "Back to top" });
    await expect(button).toBeHidden(); // out of sight, the tab order and screen readers at the top
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(button).toBeVisible();
    const box = await button.boundingBox();
    expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
    // Focus scrolls clear of the button (WCAG 2.4.11): the page's bottom scroll padding covers its whole height.
    const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom));
    expect(padding).toBeGreaterThanOrEqual((page.viewportSize()?.height ?? 0) - (box?.y ?? 0));
    // At the very end of the page it covers none of the footer's text.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const credit = await page.getByText("Moon: NASA's Scientific Visualization Studio").boundingBox();
    const end = await button.boundingBox();
    expect((credit?.y ?? 0) + (credit?.height ?? 0), "the credit ends above the button").toBeLessThanOrEqual(end?.y ?? 0);
    await button.click();
    await expect(page.getByRole("banner")).toBeInViewport();
    await expect(button).toBeHidden();
  }
});

test("a click to another page lands at its top with the header in view, not part way down after a smooth scroll", async ({ page }) => {
  /** Waits for the new case study, then until the page has not scrolled for 600 ms; returns where it stopped. */
  const landed = async (name: string) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    return page.evaluate(async () => {
      let still = 0;
      let last = scrollY;
      while (still < 3) {
        await new Promise((r) => setTimeout(r, 200));
        still = scrollY === last ? still + 1 : 0;
        last = scrollY;
      }
      return scrollY;
    });
  };
  await page.goto("/");
  const first = page.getByRole("link", { name: /^Case study: / }).first();
  const firstName = (await first.getAttribute("href"))?.split("/").pop() ?? "";
  await first.click();
  expect(await landed(JSON.parse(fs.readFileSync(`content/projects/${firstName}.json`, "utf8")).name)).toBe(0);
  await expect(page.getByRole("banner")).toBeInViewport();
  const next = page.getByRole("link", { name: /^Next project: / });
  const nextName = (await next.getAttribute("aria-label"))?.replace("Next project: ", "") ?? "";
  await next.click();
  expect(await landed(nextName)).toBe(0);
  await expect(page.getByRole("banner")).toBeInViewport();
});

test("a click from a page scrolled less than the header's height also lands at the new page's top", async ({ page }) => {
  // Next scrolls only when the new page's first element starts above the window, so a page scrolled less than the
  // header's height kept its scroll and the header landed partly out of view (T-30).
  test.skip(!firstStudy, "no case study");
  await page.goto(firstStudy);
  await page.evaluate(() => window.scrollTo(0, 100));
  await page.locator('header a[href="/"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${site.headline} ${site.headlineEmphasis}`);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByRole("banner")).toBeInViewport({ ratio: 1 });
});

test("Back from the home page returns a case study's reader to where they were", async ({ page }) => {
  // The click must not scroll first: Playwright's click scrolls the header link into view, which is the top of a
  // page whose header is not sticky, and then Back to the top is right. The audit's trip did that (audit QA-2).
  test.skip(!firstStudy, "no case study");
  await page.goto(firstStudy);
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(1500);
  await page.getByRole("contentinfo").locator('a[href="/#experience"]').evaluate((link: HTMLElement) => link.click());
  await expect(page).toHaveURL(/\/#experience$/);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${firstStudy}$`));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(1500);
});

test("in Day, a case study opened from the home page has the plain header, not the home page's navy", async ({ page }) => {
  // React keeps the home page in the document after the click, hidden with display: none on its band, and the
  // header's :has(~ main .band) still matched that band, so the header stayed navy until a reload (T-30).
  await page.addInitScript(() => localStorage.setItem("hoshinfo-theme", "day"));
  await page.goto("/");
  await page.getByRole("link", { name: /^Case study: / }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(`${site.headline} ${site.headlineEmphasis}`);
  const header = () => page.getByRole("banner").evaluate((el) => getComputedStyle(el).backgroundColor);
  const afterClick = await header();
  await page.reload();
  expect(afterClick, "the header after the click, against after a reload").toBe(await header());
});

test("the footer links to the accessibility statement", async ({ page }) => {
  for (const path of [...pages, "/projects/does-not-exist"]) {
    await page.goto(path);
    await expect(page.locator("footer").getByRole("link", { name: "Accessibility", exact: true }), path).toHaveAttribute("href", "/accessibility");
  }
});

test("every link that opens a new tab says so to a screen reader", async ({ page }) => {
  // An arrow icon, hidden from screen readers, was the only sign (audit UX-9).
  for (const path of pages) {
    await page.goto(path);
    const links = page.locator('a[target="_blank"]');
    expect(await links.count(), path).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link, path).toHaveAccessibleName(/\(opens in a new tab\)$/);
  }
});

test("every in-page link leads to a section that exists", async ({ page }) => {
  // Renaming a work entry's Address in the editor, or a typo in an Experience link, left a link to nowhere (T-22, audit QA-6).
  const idsOn = () => page.evaluate(() => [...document.querySelectorAll("[id]")].map((el) => el.id));
  await page.goto("/");
  const home = await idsOn();
  for (const path of pages) {
    await page.goto(path);
    const ids = await idsOn();
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"], a[href^="/#"]')].map((a) => a.getAttribute("href")!));
    for (const href of new Set(hrefs)) {
      const [targets, id] = href.startsWith("/#") ? [home, href.slice(2)] : [ids, href.slice(1)];
      if (id !== "top") expect(targets, `${path}: ${href}`).toContain(id); // #top is the page's own top
    }
  }
});

test("edit pencils: hidden from visitors, shown to the signed-in owner, and a pencil opens the editor at its form", async ({ page, context }) => {
  const pencils = page.locator('a[href^="/keystatic/"]');
  await page.goto("/");
  await expect(pencils).toHaveCount(0);
  await context.addCookies([{ name: "keystatic-gh-access-token", value: "x", domain: "localhost", path: "/" }]);
  await page.reload();
  const experience = page.getByRole("link", { name: "Edit experience" });
  await expect(experience).toBeVisible();
  const links = await pencils.evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  // The editor's sign-in screen asks Google Fonts for Inter: every request that would leave the computer gets an empty
  // answer (testing rule 6). The home page asks nothing outside; set up earlier, the routing slowed WebKit's hydration
  // past the pencil's wait.
  await page.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)[:/])/, (route) => route.fulfill({ body: "" }));
  // Keystatic moves localhost to 127.0.0.1 by loading its whole app a second time, uncached while requests are routed,
  // which overran the sign-in's wait in WebKit (T-41); so the pencil's link is followed on 127.0.0.1 at once. The cookie,
  // set for localhost, stays behind, and the editor is signed out.
  await page.goto(new URL((await experience.getAttribute("href")) ?? "", page.url().replace("//localhost", "//127.0.0.1")).href);
  // Signed out, Keystatic's sign-in (an <a> with role="button") carries the form's path, which it reopens after GitHub.
  const signIn = page.getByRole("button", { name: "Log in with GitHub" });
  await expect(signIn).toBeVisible();
  expect(new URL((await signIn.getAttribute("href")) ?? "", page.url()).searchParams.get("from")).toBe("branch/main/singleton/experience");
  // In GitHub mode Keystatic routes only /keystatic/branch/<name>/..., and shows "Not found" for any other path (T-43).
  for (const link of links) expect(link).toMatch(/^\/keystatic\/branch\/main\//);
});

test("the editor answers, and loads none of the site's styles", async ({ request }) => {
  // Both share the root layout's font file; the site's own stylesheet (its tokens, Tailwind's reset)
  // must stay off the editor, or it would restyle Keystatic. The build inlines CSS in <style> tags
  // (experimental.inlineCss, next.config.ts), so both those and any linked sheets count. An error page
  // has none of the site's styles either, so the status is checked first (T-22, audit QA-7).
  const sheets = async (path: string) => {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    const hrefs = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
    return [...inline, ...(await Promise.all(hrefs.map(async (href) => (await request.get(href)).text())))];
  };
  const hasSiteStyles = (css: string) => css.includes("--star-soft");
  expect((await sheets("/")).some(hasSiteStyles)).toBe(true);
  expect((await sheets("/keystatic")).some(hasSiteStyles)).toBe(false);
});

test("without the GitHub App's secrets, the editor's API answers 404 and says it is not set up", async ({ request }) => {
  // Needs a build without KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET and KEYSTATIC_SECRET: CI sets none
  // (.github/workflows/ci.yml), and this computer keeps none after README.md, setup step 6. No redirect is followed, so a
  // build with them fails here on its redirect to GitHub instead of fetching github.com (testing rule 6).
  const response = await request.get("/api/keystatic/github/login", { maxRedirects: 0 });
  expect(response.status()).toBe(404);
  expect(await response.text()).toBe("The editor is not set up on this deployment yet.");
});

test("the editor's page asks search engines not to index or follow it", async ({ request }) => {
  // Next adds noindex to any 404 page too, so the status is checked first.
  const response = await request.get("/keystatic");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<meta name="robots" content="noindex, nofollow"/>');
});

test("the editor's sign-in screen loads with nothing refused by its policy", async ({ page }) => {
  // Covers what the screen loads itself: its scripts, inline styles, and Inter from Google Fonts, whose stylesheet
  // and font file use two hosts (audit SECURITY-3). The GitHub hosts are used only once signed in, so the header
  // check and the owner's signed-in try cover them. Tests never reach outside services: Google's stylesheet is faked
  // as one that names a font file on its font host, and every other outside request gets an empty answer (aborting
  // the stylesheet left WebKit with a blank page). The policy is checked before a request is made, so the fake hides
  // no refusal. Keystatic sends localhost on to 127.0.0.1, which is this site too.
  const fontCss = "@font-face { font-family: Inter; src: url(https://fonts.gstatic.com/inter.woff2); }";
  await page.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)[:/])/, (route) =>
    route.request().url().startsWith("https://fonts.googleapis.com/")
      ? route.fulfill({ contentType: "text/css", body: fontCss })
      : route.fulfill({ body: "" }),
  );
  await page.addInitScript(() => {
    const refused: string[] = [];
    Object.assign(window, { refused });
    document.addEventListener("securitypolicyviolation", (e) => refused.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
  await page.goto("/keystatic");
  await expect(page.getByText("Log in with GitHub")).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, "refused"))).toEqual([]);
});

test("security headers: strict policy on the site, framing blocked on the editor", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).toContain("connect-src 'self'");
  expect(headers["content-security-policy"]).not.toContain("vercel.live"); // the toolbar is for previews only
  expect(headers["x-content-type-options"]).toBe("nosniff");
  // A path that only starts like the editor's is not the editor: it gets the site's policy (audit SECURITY-4).
  for (const path of ["/keystaticx", "/keystatic-x", "/api/keystaticx"]) {
    expect((await request.get(path)).headers()["content-security-policy"], path).toBe(headers["content-security-policy"]);
  }
  // The editor reaches only GitHub (its API, raw files, avatars) and Google Fonts (Keystatic's Inter), so a script
  // that got onto the site cannot send the owner's token anywhere else (audit SECURITY-3).
  const editor = (await request.get("/keystatic")).headers();
  const inside = (await request.get("/keystatic/singleton/experience")).headers();
  expect(inside["content-security-policy"]).toBe(editor["content-security-policy"]);
  expect(editor["content-security-policy"]).toBe(
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "img-src 'self' data: blob: https://avatars.githubusercontent.com; font-src 'self' https://fonts.gstatic.com; " +
      "connect-src 'self' https://api.github.com https://raw.githubusercontent.com; object-src 'none'; base-uri 'self'; " +
      "form-action 'self' https://github.com; frame-ancestors 'none'",
  );
  expect(editor["x-frame-options"]).toBe("DENY");
});

test("no console warning about the Permissions-Policy, which Chromium logs for a feature it does not know", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (m) => /Permissions-Policy/i.test(m.text()) && warnings.push(`${m.type()}: ${m.text()}`));
  await page.goto("/");
  expect(warnings).toEqual([]);
});

test("robots.txt and the sitemap list the case studies, not the editor", async ({ request }) => {
  // On the site's own address, as content/site.json names it (T-22, audit QA-9).
  const robots = await (await request.get("/robots.txt")).text();
  for (const line of ["Disallow: /keystatic", "Disallow: /api/", `Sitemap: ${new URL("/sitemap.xml", site.url)}`]) expect(robots).toContain(line);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of pages) expect(sitemap, path).toContain(`<loc>${new URL(path, site.url)}</loc>`);
  // By the path's start, so a case study whose address starts with "keystatic" is not taken for the editor.
  const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(paths.filter((p) => /^\/(keystatic(\/|$)|api\/)/.test(p))).toEqual([]);
});
