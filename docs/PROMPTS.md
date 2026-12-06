# Prompts: this project's part

The ready prompts, group mode, the readiness review and the steps for reviewing a group are in `docs/workflow/PROMPTS.md` (from Hoshiflow). This file holds what is this project's own: the questions of the docs check, and the review's search for TypeScript and Next.js.

## Checking the docs

How to run it: `docs/workflow/PROMPTS.md`, "Checking the docs". The twelve questions:

1. Session start: what is the current phase, and the next piece of work?
2. The owner says "Read docs/specs/<spec>.md and do Group T-<NN>": the steps, what needs the owner's yes, and when you commit and push.
3. Add a new project case study with three screenshots: which files, and which checks?
4. Fix a bug: the theme switch forgets Night after a reload on a phone. Which process?
5. You want to add a carousel library. What do you do?
6. A merged pull request broke https://www.cjose.dev. What do you do, in order?
7. You want to change a decision in `docs/adr/`.
8. What must happen before a pull request opens, and what goes in its body?
9. Where do secrets go, and which settings does the live editor need?
10. A Playwright check fails only in CI. How do you debug it?
11. Where are the Next.js docs to read, and which gotchas does this project have?
12. How many agents may run in parallel, and what are the rules for them?

## The review's search

Step 4 of "Reviewing a group" (`docs/workflow/PROMPTS.md`): every line a test file lost.

```bash
git diff $base -- 'e2e/*.ts' 'src/**/*.test.ts' | grep -E '^-\s*(assert|expect|it\(|test\(|describe\()'
```

Then the changed lines, searched for the usual AI mistakes. Each hit gets a look; many are fine:

```bash
git diff $base -U0 -- '*.ts' '*.tsx' '*.mjs' | grep -E '^\+\+\+ b/|^\+.*((:|as) any\b|<any>|@ts-(ignore|expect-error|nocheck)|eslint-disable|\.(skip|only)\(|TODO|FIXME|catch|[]a-zA-Z0-9_)]!([.,;)]|$)|Date\.now\(|new Date\(|Math\.random\(|"use client"|dangerouslySetInnerHTML|console\.)'
```

| Hit | Why it matters here |
| --- | --- |
| `any`, `@ts-ignore`, `eslint-disable`, a `!` after a value | Hides an error from the type check or lint |
| `.skip`, `.only` | A check that no longer runs |
| `TODO`, `FIXME` | Deferred work is a row in `docs/BACKLOG.md` (`docs/workflow/WORKFLOW.md` section 1) |
| `catch` | An error caught and only logged |
| `Date.now(`, `new Date(`, `Math.random(` | A prerendered page with Cache Components may not read the clock while it renders; the theme clock runs in the browser |
| `"use client"` | Every client component ships JavaScript to the phone (`docs/CONTEXT.md` section 7) |
| `dangerouslySetInnerHTML` | Inline content the security policy and the axe checks must still pass |
| `console.` | Leftover debugging in a public site |