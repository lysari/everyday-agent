---
name: agents
description: 'Use for any coding or UI task (writing, editing, refactoring, or building components and styles), reviewing or auditing diffs, onboarding or profiling a repository ("init", "profile this repo"), running a swarm of parallel sub-agents in separate worktrees when the user asks for one, cloning a UI, page or visual effect from an image, video or link when the user asks to clone it, or saving coding/UI rules and session corrections ("make this a rule", "from now on", "remember this").'
metadata:
  version: "2.1.23"
---

# everyday-agent

## Overview

Single entry point for **everyday-agent**. Pick the matching workflow below and read it before acting. **Default to [`workflows/workflow.md`](workflows/workflow.md)** for coding and UI tasks so work runs in fresh-context sub-agents with built-in review.

## Routing

Follow the first rule that matches:

1. **Profile or re-profile the repository** (e.g. "init", "set up project rules", "profile this repo")
   → Read and follow [`workflows/init.md`](workflows/init.md).
2. **Audit or review existing changes** (e.g. "review my diff", "check compliance", "audit changes")
   → Read and follow [`workflows/review.md`](workflows/review.md).
3. **Save a coding or UI rule / correction** (e.g. "make this a rule", "from now on", "remember this")
   → Read and follow [`workflows/update.md`](workflows/update.md).
4. **Clone a UI, page, visual effect or asset, only when the user explicitly asks to clone it** (e.g. "clone this page", "clone this screenshot")
   → Read and follow [`workflows/clone.md`](workflows/clone.md), which says which of the rules below apply. Never pick it because a request comes with a reference image, and never for cloning a Git repository or an object in code.
5. **Code or UI change — default to [`workflows/workflow.md`](workflows/workflow.md):**
   - If `.agents/project-rules.md` does not exist and the request changes code, follow [`workflows/init.md`](workflows/init.md) first, then continue below.
   - **Default (all features, bug fixes, UI work, refactors, and one-file fixes):** follow [`workflows/workflow.md`](workflows/workflow.md). The main chat never reads, searches or edits code itself, or opens an example the user supplies, however small the change.
   - **Swarm (experimental), only when the user explicitly asks for it** (e.g. "use swarm", "build these modules in parallel"): follow [`workflows/swarm.md`](workflows/swarm.md). Never pick it because a request has many modules; use the default instead.
   - **Explicitly requested in-chat execution** (user asks to run in the current session without sub-agents): follow [`workflows/use.md`](workflows/use.md).

## Rules

- Never announce the routing table to the user; pick the best path and execute it.
- Resolve the thinking setting once per request, as [`thinking/rules.md`](thinking/rules.md) → "On or off" says. When it is off, skip every instruction that starts with "When thinking is on".
- Resolve the design setting once per request, in the same order and with the same handling of bad values as the thinking setting: the current request (e.g. "design off", "skip the design rules"), the `design` field in the project's `.agents/config.json`, the `design` field in the skill's [`config.json`](config.json), then on. When it is off, never read or check against any file under `design/`, and skip every instruction that starts with "When design is on". UI work then follows the project's own rules and existing UI, and every coding, framework and thinking rule still applies. Saving a design rule with [`workflows/update.md`](workflows/update.md) works the same with design on or off.
- Resolve the know-your-code setting once per request, in the same order and with the same handling of bad values as the thinking setting: the current request (e.g. "know your code off", "skip the code explanation"), the `knowYourCode` field in the project's `.agents/config.json`, the `knowYourCode` field in the skill's [`config.json`](config.json), then on. When it is off, skip every instruction that starts with "When know-your-code is on".
- Resolve the preferred MCP servers once per request, in the same order and with the same handling of bad values as the thinking setting: the current request (e.g. "use playwright for this"), the `preferredMcp` field in the project's `.agents/config.json`, the `preferredMcp` field in the skill's [`config.json`](config.json), then an empty list. The value is a list of MCP server names, first choice first, e.g. `["playwright", "figma"]`.
  - When a step needs an MCP tool, use the first listed server that is connected and can do the step. When none can, choose a tool yourself and name it in the report. An empty list leaves every choice to you.
  - Never install or connect a server because it is listed. Tell the user which listed server is not connected.
- Resolve the comment level (`none`, `natural`, `documented`, `full`) once per request, as [`coding/references/code-structure.md`](coding/references/code-structure.md) → "Comment level" says.
- Always read [`coding/rules.md`](coding/rules.md) — plus every matching `coding/frameworks/<fw>/rules.md` row, and relevant `coding/references/*.md` topic files — before writing or editing code. When design is on, also read [`design/rules.md`](design/rules.md) (with matching `design/references/*.md` files) whenever UI or styles are touched. When thinking is on, also read [`thinking/rules.md`](thinking/rules.md) with every domain file it matches.
- When a request asks to build a page, screen, feature, or module without listing its parts, propose a numbered feature list and build only the items the user picks, as [`coding/references/change-scope.md`](coding/references/change-scope.md) → "Confirm the feature list first" says.
- If a request combines a coding task with a rule correction, finish the coding task first, then follow [`workflows/update.md`](workflows/update.md).
- Always finish code or UI changes with [`workflows/review.md`](workflows/review.md) before reporting done.
