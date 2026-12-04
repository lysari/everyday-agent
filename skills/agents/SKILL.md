---
name: agents
description: 'Use for any coding or UI task (writing, editing, refactoring, or building components and styles), reviewing or auditing diffs, onboarding or profiling a repository ("init", "profile this repo"), running parallel multi-module worktrees, or saving coding/UI rules and session corrections ("make this a rule", "from now on", "remember this").'
metadata:
  version: "2.1.4"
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
4. **Code or UI change — default to [`workflows/workflow.md`](workflows/workflow.md):**
   - If `.agents/project-rules.md` does not exist and the request changes code (beyond a trivial one-file edit), follow [`workflows/init.md`](workflows/init.md) first, then continue below.
   - **One-file edit** (the request names one existing file to change and needs no new file): follow [`workflows/use.md`](workflows/use.md) in this chat, with no sub-agent and no progress dashboard, and finish with the short review in [`workflows/review.md`](workflows/review.md). Do not read `workflows/workflow.md`.
   - **Default (all other features, bug fixes, UI work, and refactors):** follow [`workflows/workflow.md`](workflows/workflow.md).
   - **Parallel multi-module epic** (3+ decoupled modules/packages that benefit from concurrent worktrees): follow [`workflows/modules.md`](workflows/modules.md).
   - **Explicitly requested in-chat execution** (user asks to run in the current session without sub-agents): follow [`workflows/use.md`](workflows/use.md).

## Rules

- Never announce the routing table to the user; pick the best path and execute it.
- Always read [`coding/rules.md`](coding/rules.md) — plus every matching `coding/frameworks/<fw>/rules.md` row, relevant `coding/references/*.md` topic files, and [`coding/references/design.md`](coding/references/design.md) whenever UI or styles are touched — before writing or editing code.
- When a request asks to build a page, screen, feature, or module without listing its parts, propose a numbered feature list and build only the items the user picks, as [`coding/references/change-scope.md`](coding/references/change-scope.md) → "Confirm the feature list first" says.
- If a request combines a coding task with a rule correction, finish the coding task first, then follow [`workflows/update.md`](workflows/update.md).
- Always finish code or UI changes with [`workflows/review.md`](workflows/review.md) before reporting done.
