---
status: Active
date: 2026-12-04
who: Owner, 2026-12-04 (a chat with Claude: "do T-16")
---

# CI's main job runs in Playwright's own Docker image

The "Lint, build and browser tests" job runs in `mcr.microsoft.com/playwright`, at the tag that matches `@playwright/test` in `package-lock.json`, pinned by digest (`.github/workflows/ci.yml`). The browsers and their system packages come inside the image, so the job no longer runs `npx playwright install --with-deps`. The monthly check moves the tag and digest with `@playwright/test` (`docs/CONTEXT.md` section 9).

## Why

On PR #39 the runner's Ubuntu mirror (`azure.archive.ubuntu.com`) sent the 152 MB of system packages that `--with-deps` installs at about 150 kB/s, and the job hit its 15-minute limit before any test ran (T-15, `docs/archive/BACKLOG-DONE.md`). T-15's 5-minute step limit made that fail fast, but a slow mirror still failed the run. The image takes the mirror out of the job. Playwright's CI guide runs its tests this way on GitHub Actions, with `--user 1001` (https://playwright.dev/docs/ci, "Via Containers"). Its Docker guide recommends pinning the image to the project's Playwright version, since a mismatch leaves Playwright unable to find its browsers, and `--ipc=host` for Chromium (https://playwright.dev/docs/docker). The image's Dockerfile installs Node 26, `curl`, `git` and `zstd` (`utils/docker/Dockerfile.noble` at Playwright's `v1.65.2` tag), which the Node setup, the secret scan, the checkout and the npm cache need.

## Options considered

- **Keep the install step with its 5-minute limit (T-15):** no new piece in CI, but every slow mirror still means a failed run and a rerun.
- **Cache `~/.cache/ms-playwright`:** the hang was in the system packages, before the browser download started, so the cache would not have helped.
- **Cache the system packages with `actions/cache`:** more steps to keep working, and still the mirror on a cache miss.

## Revisit when

The image pull itself becomes slow or fails, or Playwright stops publishing an image for a version the project needs.
