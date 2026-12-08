# Hoshinfo

Instructions for Claude Code. How we work is in `docs/workflow/WORKFLOW.md` (from Hoshiflow, the owner's workflow kit) and this project's own part in `docs/CONTEXT.md`, both imported below; this file adds only what applies to Claude.

@AGENTS.md
@docs/workflow/WORKFLOW.md
@docs/CONTEXT.md

## Working as Claude

- The owner's standing yes (2026-11-18): Claude commits, pushes a feature branch and opens its pull request without asking each time; this is the ask in `docs/workflow/WORKFLOW.md` section 6. The owner merges pull requests; Claude never merges a pull request or pushes to `main`. A local `git merge --no-ff` happens only when the owner asks (`docs/workflow/WORKFLOW.md` section 6).
- Look at a visible change in the running app, not only in tests (the `run` skill starts it and takes screenshots).
- The review pass before a pull request (`docs/workflow/WORKFLOW.md` section 4, step 13) is the `code-review` skill with the branch as its target, plus `security-review` when that step asks for it.
- A spec group's readiness review uses the reviewers of EGM (the Elephant-Goldfish Model plugin), sent as fresh agents (`docs/workflow/PROMPTS.md`, "Readiness review"). Install the plugin so its reviewers' files are on this computer, and keep it switched off.

## Agents

1. At most 4 agents in parallel, and at most 2 review agents per batch.
2. Give each agent a written brief: the goal, the files it may write, what it must not touch, what to return.
3. Split work so two agents never write the same file.
4. Read what an agent wrote before relying on it; its summary is a claim, not proof.
