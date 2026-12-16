// Closes three gaps in Keystatic's GitHub sign-in, in @keystatic/core 0.6.10
// (node_modules/@keystatic/core/dist/keystatic-core-api-generic.node.js), around its handler rather than inside it
// (T-32, audit SECURITY-2; the owner chose this over waiting for upstream on 2026-12-16):
// - githubLogin (line 534) sends GitHub a `state` only for a return to a page other than the editor's home (line 542),
//   and githubOauthCallback (line 398) never checks it, so a link carrying someone else's `code` signed the owner's
//   browser in to their GitHub account;
// - github/logout (line 361) answers any request, so a link on another site signed the owner out;
// - githubOauthCallback put the address's `error_description` on a cjose.dev page (line 402).
// Thinkmill/keystatic#1669 and its fix #1676 cover the first; once a release closes all three, this file can go.
// A return from installing the GitHub App (Keystatic's manifest asks GitHub to sign in on install) carries no state, or
// Keystatic's fixed `state=close`, so it is refused too: anyone can send those. The install itself is done on GitHub by
// then, and signing in again from /keystatic works.

type Handler = (request: Request) => Promise<Response>;

// One cookie per sign-in, named by its state as Keystatic names its own (`ks-<state>`), so two tabs can sign in at once.
const STATE = "hoshinfo-gh-state-";
const AUTHORIZE = "https://github.com/login/oauth/authorize?";
// Only the sign-in and the return from GitHub read it. Lax still sends it on GitHub's redirect back, a top-level GET.
const ATTRIBUTES = `Path=/api/keystatic/github; HttpOnly; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;

// The route as Keystatic reads it (getParams, line 296), so an encoded or doubled slash cannot slip past.
const routeOf = (url: URL) =>
  url.pathname.replace(/^\/api\/keystatic\/?/, "").split("/").map(decodeURIComponent).filter(Boolean).join("/");

const refuse = (status: number, body: string) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

function cookie(request: Request, name: string) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
}

function withHeaders(response: Response, change: (headers: Headers) => void) {
  const headers = new Headers(response.headers);
  change(headers);
  return new Response(response.body, { status: response.status, headers });
}

export function guardGitHubAuth(handler: Handler): Handler {
  return async (request) => {
    const url = new URL(request.url);
    const route = routeOf(url);

    if (route === "github/logout") {
      // Browsers say where a request comes from. Keystatic's Log out link is same-origin; a bookmark or a typed
      // address is "none"; a browser too old to send the header is let through.
      const from = request.headers.get("sec-fetch-site");
      if (from === "cross-site" || from === "same-site") return refuse(403, "Sign out from the editor's own menu.");
      return handler(request);
    }

    if (route === "github/oauth/callback") {
      if (url.searchParams.has("error") || url.searchParams.has("error_description")) {
        return refuse(400, "GitHub sign-in did not finish. Go back to /keystatic and sign in again.");
      }
      const state = url.searchParams.get("state") ?? "";
      if (!/^[0-9a-f]{1,64}$/.test(state) || cookie(request, STATE + state) !== "1") {
        return refuse(400, "This sign-in did not start here, or took too long. Go back to /keystatic and sign in again.");
      }
      const response = await handler(request);
      return withHeaders(response, (headers) => headers.append("Set-Cookie", `${STATE}${state}=; Max-Age=0; ${ATTRIBUTES}`));
    }

    const response = await handler(request);
    const location = response.headers.get("location");
    if (!location?.startsWith(AUTHORIZE)) return response;
    // github/login, or github/repo-not-found when its refresh fails. Keystatic's own state (hex, line 538) is kept when
    // it set one, as its callback finds the page to reopen by it. An hour leaves time for GitHub's two-factor step.
    const authorize = new URL(location);
    const state = authorize.searchParams.get("state") ?? crypto.randomUUID().replaceAll("-", "");
    authorize.searchParams.set("state", state);
    return withHeaders(response, (headers) => {
      headers.set("Location", authorize.toString());
      headers.append("Set-Cookie", `${STATE}${state}=1; Max-Age=3600; ${ATTRIBUTES}`);
    });
  };
}
