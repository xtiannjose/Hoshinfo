import { makeRouteHandler } from "@keystatic/next/route-handler";

import config from "../../../../../keystatic.config";
import { guardGitHubAuth } from "../github-guard";

// Saves edits: to the files on disk in development, through GitHub on the live site.
// Outside development Keystatic needs the GitHub App's secrets (it throws without them, which would
// fail the build). Until they are set on the deployment, the editor's API answers 404 instead.
const ready =
  process.env.NODE_ENV === "development" ||
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET);

const notSetUp = () => new Response("The editor is not set up on this deployment yet.", { status: 404 });

// Keystatic answers GET and POST with one handler; the guard closes its sign-in's gaps (T-32, github-guard.ts).
const editor = ready ? guardGitHubAuth(makeRouteHandler({ config }).GET) : notSetUp;

export const GET = editor;
export const POST = editor;
