/**
 * Where the editor saves: through GitHub on the build, and so on the live site (GitHub mode); to the files on disk in
 * development (local mode), unless NEXT_PUBLIC_KEYSTATIC_STORAGE=github tries GitHub mode there, which is how the
 * GitHub App is first set up (README.md, setup steps 1 to 5). Shared by keystatic.config.ts and the pencils, so the
 * condition has one home. Each is read when called, as plain `process.env.<NAME>`, which Next writes into the bundle
 * at build time: this file also ships to the browser with the editor (src/app/keystatic/keystatic.tsx).
 */
export const githubStorage = () => process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github";

/**
 * A pencil's link to an entry's form. In GitHub mode Keystatic routes only /keystatic/branch/<name>/... and shows
 * "Not found" for any other path (T-43); main is the branch the live editor saves to.
 */
export const editorHref = (path: string) => `/keystatic/${githubStorage() ? "branch/main/" : ""}${path}`;
