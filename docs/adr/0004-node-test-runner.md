---
status: Active
date: 2026-12-04
who: Owner, 2026-12-04 (a chat with Claude: "do all of them" for the open backlog, T-2 included; Claude picked the runner and recorded it here)
---

# Unit tests run on Node's own test runner, with no package

The unit tests are `*.test.ts` files next to the code in `src/`, run by `npm run test:unit` (`node --test`). Node 24 strips the TypeScript types itself. The check command and CI run them before the build (`docs/CONTEXT.md` sections 4 and 9).

## Why

Testing rule 1 wants a unit test for logic with a branch, and until now only the browser checks covered it (T-2). Node 24 (`engines` in `package.json`) runs TypeScript test files without a build step, and `node:test` has the mocks the rules ask for: `mock.method` fakes `fs`, and `node:vm` runs the theme clock's head script with a fake clock and storage. The docs checks already run on `node --test`, so this adds no new tool and no package. The tests import with a `.ts` extension, which Node needs, so `tsconfig.json` allows that (`allowImportingTsExtensions`, valid with `noEmit`). Then the build type-checks the tests along with the site.

## Options considered

- **Vitest, as in Hoshikopi and Hoshimono:** watch mode and a nicer report, but it is a dev dependency with its own config, for a handful of functions.
- **Playwright's runner for unit tests too:** it is already installed, but it is built for browsers and would start a server for code that needs none.

## Revisit when

The tests need what `node:test` lacks: component tests that render React, coverage across files that `--experimental-test-coverage` does not give, or so many tests that watch mode matters.
