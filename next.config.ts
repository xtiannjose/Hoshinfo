import fs from "node:fs";
import path from "node:path";

import { imageSize } from "image-size";
import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/** Width and height of every screenshot, by its address ("/shots/<path>"); none where public/shots is missing (T-42). */
const shotSizes = (dir = "public/shots") =>
  Object.fromEntries(
    (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, encoding: "utf8" }) : [])
      .filter((file) => /\.(png|jpe?g|webp|avif|gif)$/i.test(file))
      .map((file) => {
        const { width, height } = imageSize(fs.readFileSync(path.join(dir, file)));
        return [`/shots/${file.split(path.sep).join("/")}`, [width, height]];
      }),
  );

// The site's Content Security Policy. Next's own inline scripts differ on every page, and nonces would
// make every page dynamic, so scripts keep 'unsafe-inline'.
// What it does block: scripts, styles and fonts from other sites, sending data anywhere but this site
// (connect-src, img-src), plugins, <base> tricks, and being framed. Development adds what hot reload needs.
// Preview deployments (VERCEL_ENV, set at build time) also allow Vercel's toolbar and comments, with the
// hosts Vercel's docs list; production never does.
const preview = process.env.VERCEL_ENV === "preview";
const toolbar = (hosts: string) => (preview ? ` ${hosts}` : "");
// The editor (/keystatic) gets the same policy plus what Keystatic reaches from the browser: GitHub's API and raw
// files (node_modules/@keystatic/core/dist/keystatic-core-ui.js, lines 550-553 and 1686), the owner's avatar from
// GitHub's avatarUrl (lines 1661 and 6137), and Google Fonts for its Inter font (line 1814). Its sign-in cookie holds
// a token that can write to the repository, and scripts can read it, so the editor sends nothing anywhere else (audit
// SECURITY-3). Its forms may also post to github.com, where Keystatic's one-time "Create GitHub App" form goes
// (line 7595).
const csp = (editor: boolean) => {
  const keystatic = (hosts: string) => (editor ? ` ${hosts}` : "");
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${toolbar("https://vercel.live")}`,
    `style-src 'self' 'unsafe-inline'${keystatic("https://fonts.googleapis.com")}${toolbar("https://vercel.live")}`,
    `img-src 'self' data: blob:${keystatic("https://avatars.githubusercontent.com")}${toolbar("https://vercel.live https://vercel.com")}`,
    `font-src 'self'${keystatic("https://fonts.gstatic.com")}${toolbar("https://vercel.live https://assets.vercel.com")}`,
    `connect-src 'self'${dev ? " ws:" : ""}${keystatic("https://api.github.com https://raw.githubusercontent.com")}${toolbar("https://vercel.live wss://ws-us3.pusher.com")}`,
    ...(preview ? ["frame-src https://vercel.live"] : []),
    "object-src 'none'",
    "base-uri 'self'",
    `form-action 'self'${keystatic("https://github.com")}`,
    // No upgrade-insecure-requests: every resource is this site's own, and HSTS already keeps the site on
    // https. Safari also applied it to http://localhost, so `next start` served a page with no styles or scripts.
    "frame-ancestors 'none'",
  ].join("; ");
};

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Next's default steps plus 480: a phone cover needs about 400 device pixels on a 2x phone, and between 384 and
    // 640 it took the 640 file, a third larger (audit PERF-SEO-6). The defaults are in
    // node_modules/next/dist/docs/app/api-reference/components/image.md, "imageSizes".
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 480],
  },
  experimental: {
    // The site's CSS (Tailwind, 33 kB, under 7 kB with brotli) arrives inside the HTML, not as two render-blocking
    // files, so the first paint comes sooner on a slow phone (T-10, measured again for audit DEV-6). Next also sends
    // it once more in the page's data, for the site's layout (inlineCss.md in
    // node_modules/next/dist/docs/app/api-reference/config/next-config-js/). style-src already allows inline styles.
    inlineCss: true,
    // The 404 page is app/global-not-found.tsx, served only for a 404. A root not-found.tsx ships with every page,
    // with its chrome and a third copy of the CSS, and that delayed the first paint (node_modules/next/dist/docs/
    // app/api-reference/file-conventions/not-found.md, "Good to know"; audit DEV-6).
    globalNotFound: true,
  },
  // Pages read content/*.json with fs (src/content/index.ts) and src/proxy.ts checks content/projects on
  // each case study request, so the JSON ships with the server functions.
  outputFileTracingIncludes: {
    "/**/*": ["./content/**/*.json"],
  },
  // sizeOf in src/content/index.ts reads the screenshots' sizes from a path built at run time, so the tracer put all
  // of public/shots (19.4 MB) into every function, and Vercel stores that once per deployment (T-42). The CDN serves
  // the files themselves, and a page that renders on request (for a link-preview bot) takes the sizes below.
  outputFileTracingExcludes: {
    "/**/*": ["./public/shots/**/*"],
  },
  // Every screenshot's size, read once here and written into the server code by the build (env.md in
  // node_modules/next/dist/docs/app/api-reference/config/next-config-js/), for the functions that lack the files.
  env: { SHOT_SIZES: JSON.stringify(shotSizes()) },
  // Tools that ask for /favicon.ico by name (feed readers, bookmarks, some crawlers) get the icon that src/app/icon.tsx
  // draws for <link rel="icon">, instead of the 404 page; browsers take PNG at that address (audit QA-12).
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon" }];
  },
  // Later rules override earlier ones for the same header.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // No browsing-topics: Chromium no longer knows that feature and warned about it on every page, and no script
          // here calls Topics while the CSP lets no outside script run, so the opt-out guarded nothing (T-20, the owner's yes).
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      // The site's policy everywhere but the editor, which has its own. The lookahead stops at "/" or the end, as
      // without that boundary /keystaticx had no policy at all (audit SECURITY-4). Each path matches one rule, so
      // the result does not depend on how a host merges two values of one header (Next keeps the last one).
      { source: "/((?!keystatic(?:/|$)).*)", headers: [{ key: "Content-Security-Policy", value: csp(false) }] },
      { source: "/keystatic/:path*", headers: [{ key: "Content-Security-Policy", value: csp(true) }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
