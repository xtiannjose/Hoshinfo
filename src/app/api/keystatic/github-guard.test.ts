import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { makeRouteHandler } from "@keystatic/next/route-handler";

import { guardGitHubAuth } from "./github-guard.ts";

// Keystatic's own route handler in GitHub mode, as the live editor runs it, with made-up app keys. Every test fakes
// fetch, so nothing reaches GitHub (testing rule 6), and a test that expects no call counts them (T-32).
const { GET } = makeRouteHandler({
  config: { storage: { kind: "github", repo: { owner: "example", name: "site" } } } as never,
  clientId: "client-id",
  clientSecret: "client-secret",
  secret: "a-made-up-secret-long-enough-for-keystatic",
});
const route = guardGitHubAuth(GET);

const request = (path: string, headers: Record<string, string> = {}) => new Request(`https://www.cjose.dev/api/keystatic/${path}`, { headers });
const call = (path: string, headers?: Record<string, string>) => route(request(path, headers));
const cookies = (response: Response) => response.headers.getSetCookie();
const stateOf = (response: Response) => new URL(response.headers.get("location") ?? "").searchParams.get("state");

function fakeGitHub(t: TestContext) {
  const tokens = { access_token: "token", expires_in: 28800, refresh_token: "refresh", refresh_token_expires_in: 15897600, scope: "", token_type: "bearer" };
  return t.mock.method(globalThis, "fetch", async () => Response.json(tokens));
}

test("the editor's sign-in sends GitHub a state, and an HttpOnly cookie keeps it an hour for the return", async (t) => {
  fakeGitHub(t);
  const response = await call("github/login");
  assert.equal(response.status, 307);
  assert.match(response.headers.get("location") ?? "", /^https:\/\/github\.com\/login\/oauth\/authorize\?/);
  const state = stateOf(response);
  assert.match(state ?? "", /^[0-9a-f]{32}$/);
  const kept = cookies(response).find((c) => c.startsWith(`hoshinfo-gh-state-${state}=1;`));
  assert.ok(kept, "the state cookie is set");
  assert.match(kept, /HttpOnly/);
  assert.match(kept, /SameSite=Lax/);
  assert.match(kept, /Path=\/api\/keystatic\/github/);
  // An hour leaves time for GitHub's two-factor step; a return after it finds no cookie and is refused (EC-16).
  assert.match(kept, /Max-Age=3600(;|$)/);
});

test("a sign-in from a page deep in the editor keeps Keystatic's own state, which reopens that page", async (t) => {
  fakeGitHub(t);
  const response = await call(`github/login?from=${encodeURIComponent("branch/main/collection/projects")}`);
  const state = stateOf(response);
  assert.ok(state);
  assert.ok(cookies(response).some((c) => c.startsWith(`ks-${state}=`)), "Keystatic's cookie for the page stays");
  assert.ok(cookies(response).some((c) => c.startsWith(`hoshinfo-gh-state-${state}=1;`)));
});

// An app install's return looks like the first two cases, so it is refused on purpose (github-guard.ts says why).
test("a return from GitHub without the state its sign-in set is refused, and never reaches GitHub", async (t) => {
  const github = fakeGitHub(t);
  const cases = [
    ["code=someone-elses", ""],
    ["code=someone-elses&state=close", ""],
    ["code=someone-elses&installation_id=1&setup_action=install", ""],
    ["code=someone-elses&state=aaaa", "hoshinfo-gh-state-bbbb=1"],
    ["code=someone-elses", "hoshinfo-gh-state-bbbb=1"],
    ["code=someone-elses&state=bbbb", "hoshinfo-gh-state-bbbb=0"],
  ];
  for (const [query, cookie] of cases) {
    const response = await call(`github/oauth/callback?${query}`, cookie ? { cookie } : {});
    assert.equal(response.status, 400, query);
    assert.ok(!cookies(response).some((c) => c.startsWith("keystatic-gh-access-token=")), `${query} signs nobody in`);
  }
  assert.equal(github.mock.callCount(), 0);
});

test("a return from GitHub with the state its sign-in set signs in, and the state cookie goes", async (t) => {
  const github = fakeGitHub(t);
  const state = stateOf(await call("github/login"));
  const response = await call(`github/oauth/callback?code=mine&state=${state}`, { cookie: `other=1; hoshinfo-gh-state-${state}=1` });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "/keystatic");
  assert.ok(cookies(response).some((c) => c.startsWith("keystatic-gh-access-token=token;")));
  assert.ok(cookies(response).some((c) => c.startsWith(`hoshinfo-gh-state-${state}=;`) && /Max-Age=0/.test(c)));
  assert.equal(github.mock.callCount(), 1);
});

test("two sign-ins at once, in two tabs, both finish", async (t) => {
  fakeGitHub(t);
  const [first, second] = [stateOf(await call("github/login")), stateOf(await call("github/login"))];
  const cookie = `hoshinfo-gh-state-${first}=1; hoshinfo-gh-state-${second}=1`;
  for (const state of [first, second]) {
    assert.equal((await call(`github/oauth/callback?code=mine&state=${state}`, { cookie })).status, 307);
  }
});

test("an error from GitHub shows a fixed message, never the text in the address", async (t) => {
  const github = fakeGitHub(t);
  const description = encodeURIComponent("Your account is locked. Call 555-0100.");
  const response = await call(`github/oauth/callback?error=access_denied&error_description=${description}`);
  assert.equal(response.status, 400);
  const body = await response.text();
  assert.doesNotMatch(body, /555-0100|locked/);
  assert.match(body, /sign in again/);
  assert.equal(github.mock.callCount(), 0);
});

test("sign-out from another site is refused, however the address spells it", async (t) => {
  fakeGitHub(t);
  for (const path of ["github/logout", "github%2Flogout", "github//logout", "github/logout/"]) {
    for (const site of ["cross-site", "same-site"]) {
      const response = await call(path, { "sec-fetch-site": site, cookie: "keystatic-gh-access-token=token" });
      assert.equal(response.status, 403, `${path} from ${site}`);
      assert.deepEqual(cookies(response), []);
    }
  }
});

test("sign-out from the editor's own menu, a bookmark or a typed address still works", async (t) => {
  fakeGitHub(t);
  const allowed: Record<string, string>[] = [{ "sec-fetch-site": "same-origin" }, { "sec-fetch-site": "none" }, {}];
  for (const headers of allowed) {
    const response = await call("github/logout", headers);
    assert.equal(response.status, 307, JSON.stringify(headers));
    assert.equal(response.headers.get("location"), "/keystatic");
    assert.ok(cookies(response).some((c) => c.startsWith("keystatic-gh-access-token=;")));
  }
});

// Keystatic's editor calls this route when GitHub hides the repository; with no refresh cookie it falls back to its
// sign-in, which from the editor's home sends GitHub no state, so the state is the guard's (AC-9).
test("github/repo-not-found, when the token cannot be refreshed, sends the owner to sign in with a state, and a cookie keeps it for the return", async (t) => {
  const github = fakeGitHub(t);
  const response = await call("github/repo-not-found");
  assert.equal(response.status, 307);
  assert.match(response.headers.get("location") ?? "", /^https:\/\/github\.com\/login\/oauth\/authorize\?/);
  const state = stateOf(response);
  assert.match(state ?? "", /^[0-9a-f]{32}$/);
  const kept = cookies(response).find((c) => c.startsWith(`hoshinfo-gh-state-${state}=1;`));
  assert.ok(kept, "the state cookie is set");
  assert.match(kept, /Max-Age=3600(;|$)/);
  assert.equal(stateOf(await GET(request("github/repo-not-found"))), null, "Keystatic alone sends no state");
  assert.equal(github.mock.callCount(), 0);
});

test("the editor's other routes answer as Keystatic does", async (t) => {
  fakeGitHub(t);
  for (const path of ["github/refresh-token", "nothing-here", "tree?branch=main"]) {
    const [guarded, plain] = [await call(path), await GET(request(path))];
    assert.equal(guarded.status, plain.status, path);
    assert.equal(await guarded.text(), await plain.text(), path);
  }
});
