---
name: everyday-agent
description: Main entry point for everyday-agent. Defaults to everyday-workflow for coding and UI tasks, and automatically routes profiling, diff reviews, parallel modules, and rule updates.
metadata:
  version: "1.0.0"
---

# everyday-agent

## Overview

Single entry point for all **everyday-agent** workflows. **Default to `everyday-workflow`** for coding and UI tasks so work runs in fresh-context sub-agents with built-in review, and route specialized requests automatically.

## Routing

Follow the first rule that matches:

1. **Profile or re-profile the repository** (e.g. "init", "set up project rules", "profile this repo")
   → Run `everyday-init`.
2. **Audit or review existing changes** (e.g. "review my diff", "check compliance", "audit changes")
   → Run `everyday-review`.
3. **Save a coding or UI rule / correction** (e.g. "make this a rule", "from now on", "remember this")
   → Run `everyday-update`.
4. **Code or UI change — default to `everyday-workflow`:**
   - If `.agents/project-rules.md` does not exist and the request changes code (beyond a trivial one-file edit), run `everyday-init` first, then continue below.
   - **Default (all normal features, bug fixes, UI work, and refactors):** run `everyday-workflow` (note: `everyday-workflow` automatically skips spawning a sub-agent for a single named existing file edit).
   - **Parallel multi-module epic** (3+ decoupled modules/packages that benefit from concurrent worktrees): run `everyday-modules`.
   - **Explicitly requested in-chat execution** (user asks to run in the current session without sub-agents): run `everyday-use`.

## Rules

- Never announce the routing table to the user; pick the best path and execute it.
- If a request combines a coding task with a rule correction, finish the coding task first, then run `everyday-update`.
- Always finish code or UI changes with `everyday-review` before reporting done.
