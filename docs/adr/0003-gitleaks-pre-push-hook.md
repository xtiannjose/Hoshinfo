---
status: Active
date: 2026-12-04
who: Owner, 2026-12-04 (a chat with Claude: option A of the three for T-1)
---

# Gitleaks scans for secrets in a plain git hook before every push, and again in CI

A pre-push hook in `.githooks/pre-push` runs Gitleaks on the whole history and stops the push on a finding. Each clone turns it on once with `git config core.hooksPath .githooks` (`README.md`, "Run it"). CI's main job runs the same scan first, with the Gitleaks binary pinned to a version and its SHA-256 (`.github/workflows/ci.yml`).

## Why

The repository is public, so a secret that reaches GitHub has to be rotated. GitHub's push protection is on (`gh api repos/xtiannjose/Hoshinfo`, `security_and_analysis`, checked 2026-12-04), but it only knows token formats such as GitHub's and Vercel's, so a random string like the editor's `KEYSTATIC_SECRET` gets past it. Git runs hooks from any folder named in `core.hooksPath`, so no npm package is needed. Gitleaks is a single binary. CI pins 8.30.1, the version Hoshiask's CI pins; the hook runs whichever Gitleaks the computer has (8.30.1 on the owner's). Saves from the live editor commit to `main` on GitHub, where no local hook runs, so the CI scan covers them. Because the scan runs in the job that Vercel's Deployment Checks wait on, a leak also holds the deploy.

## Options considered

- **Husky, as in Hoshimono:** it turns the hook on during `npm install`, but it adds a dev dependency for what one `git config` line already does.
- **The CI scan alone, as in Hoshiask:** it finds a secret only after the secret is public.
- **GitHub's push protection alone:** it misses secrets that have no known token format.

## Revisit when

A second person or computer works on the repository and the one-time `git config` step gets skipped, or Gitleaks reports false positives often enough to need a `.gitleaksignore`.
