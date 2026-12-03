# Backlog: done and dropped

| ID | Item | When | Status |
| --- | --- | --- | --- |
| T-6 | `.claude/settings.json` hardened, an owner step since agents may not edit it: its paths are anchored at the project root (`/.env`, not `./.env`, which follows the session's folder), and `Read(/.vercel/**)` covers what `vercel pull` writes. A recursive `grep` or a script still gets past the Read denies, and native Windows has no sandbox, so the lasting fix stays no `.env` with values on this computer (`docs/CONTEXT.md` section 9; code.claude.com/docs/en/permissions.md, sandboxing.md) | 2026-12-03 | Done |
| T-5 | Hoshikopi's case study numbers were stale (193 Vitest tests, 194 Playwright tests, 14 decision records); they now match `docs/facts/hoshikopi.md` (575, 335 and 15), and Hoshimono's were refreshed with them (396, 83 and 23) | 2026-12-03 | Done |
| T-3 | The repository allows merge commits only (GitHub, Settings, General, Pull Requests: untick "Allow squash merging" and "Allow rebase merging"), as `docs/workflow/WORKFLOW.md` section 4, step 6 says: an owner step | 2026-12-03 | Done |