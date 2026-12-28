// Loaded into the server that e2e/bots.mjs starts (NODE_OPTIONS=--import): every path under public/shots reads as
// missing, as in Vercel's functions (T-42), so the check moves no file in the working tree and a killed run leaves
// nothing behind. Covers every fs function that takes the path first, in its sync, callback and promise forms.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const shots = path.join(process.cwd(), "public", "shots");
const hidden = (p) => {
  if (typeof p !== "string" && !(p instanceof URL) && !Buffer.isBuffer(p)) return false;
  const file = path.resolve(p instanceof URL ? fileURLToPath(p) : String(p));
  return file === shots || file.startsWith(shots + path.sep);
};
const missing = (p) => Object.assign(new Error(`ENOENT: no such file or directory, '${p}' (hidden by e2e/no-shots.mjs)`), { code: "ENOENT", path: String(p) });

const wrap = (real, style) =>
  function (p, ...rest) {
    if (!hidden(p)) return real.call(this, p, ...rest);
    if (style === "exists") return false;
    if (style === "promise") return Promise.reject(missing(p));
    const callback = rest.at(-1);
    if (style === "sync" || typeof callback !== "function") throw missing(p);
    process.nextTick(callback, missing(p));
  };
// The wrapper keeps the original's own properties: realpathSync.native, which Next calls on Linux and macOS, and the
// util.promisify symbols of fs.read and fs.write. A .native variant is hidden the same way.
const hide = (target, name, style) => {
  const real = target[name];
  const wrapper = Object.defineProperties(wrap(real, style), Object.getOwnPropertyDescriptors(real));
  if (typeof real.native === "function") wrapper.native = wrap(real.native, style);
  target[name] = wrapper;
};
// Lower-case functions only (not Stats, Dirent and the other classes); streams and watchers report errors their own way.
for (const name of Object.keys(fs).filter((n) => typeof fs[n] === "function" && /^[a-z]/.test(n) && !/Stream$|watch|^exists$/i.test(n))) {
  hide(fs, name, name === "existsSync" ? "exists" : name.endsWith("Sync") ? "sync" : "callback");
}
for (const name of Object.keys(fs.promises).filter((n) => typeof fs.promises[n] === "function")) hide(fs.promises, name, "promise");
syncBuiltinESMExports();
