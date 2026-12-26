# Everyday Swarm

> **Experimental.** Run this workflow only when the user explicitly asks for a swarm or for parallel modules. Otherwise follow `workflows/workflow.md`, however many modules the request has.

## Overview

Execute complex, multi-module engineering tasks in **parallel** with **zero merge conflicts**.

While `workflows/workflow.md` executes tasks sequentially to prevent race conditions on shared files, `workflows/swarm.md` unlocks concurrent development across independent architectural modules, domains, packages, or components. It reduces total cycle time from $O(N)$ linear latency to $O(\text{waves})$ concurrent execution.

It prevents code collisions, dirty-tree clashes, lockfile divergence, and git index lockouts through five structural pillars:
1. **Wave 0 (Contract Freeze)**: Shared types, API contracts, DTOs, and schemas are defined and frozen first.
2. **Disjoint Boundary Partitioning**: Each parallel worker is strictly confined to a disjoint set of files and directories ($A \cap B = \emptyset$).
3. **Same-File Protocol**: When changes must touch the same file, applies structured patterns (Wave 2 Stitcher, Pre-Decomposition, or Worktree Section Branching).
4. **Workspace Isolation**: Each sub-agent operates in an isolated physical directory (Git worktrees for Claude Code/Cursor, or branch workspaces in Antigravity).
5. **Merge-on-Pass & Integration Gate**: Merges each branch as soon as its worker passes, resolves any textual or semantic conflicts using an AI Merge Resolver, then wires central registration and validates cross-module builds once the whole wave is merged.

```mermaid
flowchart TD
    User([User Request / Epic]) --> Main[Main Agent: Orchestrator]
    Main --> Decomp[Architectural Boundary Decomposition]

    subgraph Wave0 ["Wave 0: Shared Contract Freeze (Synchronous)"]
        W0_Worker["Sub-Agent: Implement Shared Types & Schemas"]
        W0_Review["review.md on Shared Contracts"]
        W0_Worker --> W0_Review
    end

    subgraph Wave1 ["Wave 1: Parallel Module Workers (Isolated Workspaces)"]
        direction LR
        subgraph WorkerA ["Worker A: Module 1"]
            WA_Worktree["Worktree / Branch A"]
            WA_Impl["use.md on Module 1"]
            WA_Audit["review.md [PASS]"]
            WA_Merge["Merge Branch A into Integration"]
            WA_Worktree --> WA_Impl --> WA_Audit --> WA_Merge
        end

        subgraph WorkerB ["Worker B: Module 2"]
            WB_Worktree["Worktree / Branch B"]
            WB_Impl["use.md on Module 2"]
            WB_Audit["review.md [PASS]"]
            WB_Merge["Merge Branch B into Integration"]
            WB_Worktree --> WB_Impl --> WB_Audit --> WB_Merge
        end

        subgraph WorkerC ["Worker C: Module 3"]
            WC_Worktree["Worktree / Branch C"]
            WC_Impl["use.md on Module 3"]
            WC_Audit["review.md [PASS]"]
            WC_Merge["Merge Branch C into Integration"]
            WC_Worktree --> WC_Impl --> WC_Audit --> WC_Merge
        end
    end

    subgraph Wave2 ["Wave 2: Integration Gate"]
        Wire["1. Central Wiring (Routes, Navigation, Root Exports)"]
        Build["2. Cross-Module Build & Test Verification"]
        Cleanup["3. Prune Worktrees & Terminate Branches"]
        Handoff["4. Hand Off Integration Branch"]
        Wire --> Build --> Cleanup --> Handoff
    end

    Decomp --> Wave0
    Wave0 --> Wave1
    WorkerA --> Wave2
    WorkerB --> Wave2
    WorkerC --> Wave2
    Wave2 --> Done([Final Delivery Reported to User])
```

---

## When to Use

Once the user has asked for a swarm, it fits:

- **Multi-Module / Full-Stack Features**: Features spanning independent frontend UI, backend API routes, and service layers that can run simultaneously once API contracts are set.
- **Monorepos & Micro-Frontends**: Independent changes across separate packages (e.g. `packages/auth`, `packages/billing`, `packages/components`).
- **Multiple Independent UI Screens or Widgets**: Adding 3 or more standalone components, dashboard cards, or settings tabs.
- **Batch Independent Refactors / Conversions**: Migrating multiple independent modules to TypeScript or updating tests across disparate directories.

### When to Skip (Use `workflows/workflow.md` instead)

Tell the user why when they asked for a swarm and one of these applies:
- The task is small (< 3 files) or confined to a single directory.
- The changes have tight, interdependent step-by-step logic that cannot be decoupled.
- The repository has an entangled monolithic file structure where all logic resides in 1 or 2 central files.

---

## Roles and Responsibilities

### 1. Main Agent (Parallel Orchestrator)
- **Zero In-Depth Code Editing**: The Main Agent coordinates the pipeline, handles Git worktree creation/cleanup, merges branches, and monitors sub-agents.
- **Defines Boundary Contracts**: Identifies modules, determines the file globs for each worker, and enforces that file sets are completely disjoint.
- **Manages Concurrency**: Spawns workers in parallel waves, never more than [`maxConcurrentWorkers`](#concurrency-setting) at a time.
- **Executes the Integration Gate**: In Wave 2, resolves central wiring, runs the full test/typecheck suite, and cleans up worktrees.

### 2. Ephemeral Module Worker (Sub-Agent)
- **Runs in Workspace Isolation**: Operates exclusively inside its assigned Git worktree or branch workspace, whose absolute path the brief gives.
- **Respects Assigned Boundary**: Writes and edits code **only** within its designated file glob. Never modifies files outside its boundary or files created by Wave 0.
- **Runs the Full everyday-agent Lifecycle**: Reads `workflows/use.md` first, executes implementation, and achieves a `[PASS]` verdict from `workflows/review.md` inside its own worktree before reporting back.
- **Commits Its Work**: Commits everything to its own branch after `[PASS]`. Uncommitted work cannot be merged.

---

## Concurrency Setting

`maxConcurrentWorkers` is the maximum number of module workers that may run at the same time: a whole number of 1 or more, or `"auto"`. Resolve it once in Stage 1, in this order:

1. **User request**: a number or "auto" stated in the current request (e.g. "run 5 workers at a time").
2. **Project config**: the `maxConcurrentWorkers` field in the project's `.agents/config.json`.
3. **Skill config**: the `maxConcurrentWorkers` field in `config.json` at the skill root:
   ```json
   {
     "maxConcurrentWorkers": "auto"
   }
   ```
4. **Default**: `"auto"`, when no step above gives a valid value.

`"auto"` sets no fixed maximum: it starts one worker for every module that is ready, so the number follows the tasks. A module is ready when every module it depends on is merged. A wave with 2 ready modules runs 2 workers; a wave with 8 runs 8.

The value must be a whole number of 1 or more, or `"auto"`. When a step gives anything else, skip it, go on to the next step, and tell the user where the bad value came from. A value of `1` runs modules one at a time while keeping worktree isolation. When a wave has more modules than `maxConcurrentWorkers`, start the next queued module as soon as a slot frees: when a running worker's branch is merged, so the new worktree branches from the updated integration branch, or when a worker is blocked (see [Parallel Execution & Monitoring](#3-parallel-execution--monitoring)). Skip any queued module whose dependencies are not merged yet.

---

## Progress File

The Main Agent keeps one progress file (e.g. `task-progress.md`) in the main workspace. Only the Main Agent edits it; workers never touch it.

- The header states the integration branch and `maxConcurrentWorkers`.
- Each wave has one table with the columns `Module | Depends on | Boundary | Status | Commit`. The Wave 2 table lists the central files it wires.
- Each module has exactly one row. When its status changes, edit that row in place. Never add a second row for the same module.
- `Status` is one of `queued`, `running`, `passed`, `merged`, or `blocked` (with the reason). `Commit` holds the merge commit once the row is `merged`.

```markdown
Integration branch: `feat/user-billing` · `maxConcurrentWorkers`: auto

## Wave 1
| Module | Depends on | Boundary | Status | Commit |
|---|---|---|---|---|
| billing-api | — | `src/features/billing/api/**` | merged | `a1b2c3d` |
| billing-ui | billing-api | `src/features/billing/ui/**` | running | |
| invoices | — | `src/features/invoices/**` | running | |
| receipts | invoices | `src/features/receipts/**` | queued | |
```

---

## Same-File Protocol (Working with the Same File)

Can parallel workers edit the **same file**?
- **In the same working tree**: **NEVER.** Two agents running concurrently in the same working folder will clobber each other's edits and corrupt the git index.
- **In separate worktrees/branches**: **YES**, by following one of the three strategies below:

```mermaid
flowchart TD
    SameFile["Tasks touch the same file?"] --> Type{"What kind of file?"}
    
    Type -- "Central Registration / Router / App.tsx" --> P1["Pattern 1: Wave 2 Stitcher (Recommended)\nWorkers export independent modules;\nOrchestrator wires the shared file in Wave 2"]
    
    Type -- "Monolithic Legacy File (>500 lines)" --> P2["Pattern 2: Wave 0 Pre-Decomposition\nExtract file into domain sub-files first;\nWorkers edit distinct files in Wave 1"]
    
    Type -- "Single File Cannot Be Split" --> P3["Pattern 3: Worktree Branching + AI Merge Resolver\nWorkers edit distinct sections in isolated worktrees;\nAI Merge Resolver reconciles diffs & markers on merge"]
```

### Pattern 1: Wave 2 Central Stitcher (Recommended)
Use for registration files (`routes.ts`, `App.tsx`, `index.ts`, `di-container.ts`):
1. **Wave 1**: Parallel workers export their self-contained service, route, or component from their own folder without touching the central file.
2. **Wave 2**: The Orchestrator (or a single integration sub-agent) registers all exported modules into the shared file in one single, clean edit.

### Pattern 2: Wave 0 Pre-Decomposition (Modularize First)
Use when a large, existing file has multiple responsibilities that need updating:
1. **Wave 0 (Contract Freeze)**: Refactor the monolithic file into separate domain sub-files (e.g. `user-auth.ts`, `user-billing.ts`, `user-profile.ts`).
2. **Wave 1**: Parallel workers each modify their own separate extracted sub-file with zero chance of conflict.

### Pattern 3: Worktree Branching + AI Merge Resolver
Use when two tasks **must** modify distinct functions or sections of the exact same file and it cannot be split:
1. **Wave 1**: Assign each worker an isolated worktree on a separate branch (`agent/feature-a`, `agent/feature-b`). Ensure each worker knows which function/section it is assigned to touch.
2. **Merge-on-Pass**: When merging `agent/feature-b` into the integration branch after its worker passes:
   - If Git 3-way auto-merges cleanly $\to$ run build & tests.
   - If Git halts with a merge conflict $\to$ spawn an **AI Merge Resolver** sub-agent to reconcile conflict markers (`<<<<<<< HEAD`), preserve both features, unify imports, and verify with tests.

---

## Step-by-Step Procedure

### Stage 1: Fast Scoping & Dependency Partitioning

1. Resolve the thinking, design, know-your-code and preferred MCP settings and the comment level, as the router `SKILL.md` → "Rules" says. When thinking is on, follow `workflows/workflow.md` Stage 1 step 1 for the goal, the kinds of user, and the places the change shows up. Then analyze the user's request and map out target modules and file boundaries. When the request does not list the parts to build, confirm the feature list first, as `coding/references/change-scope.md` → "Confirm the feature list first" says, and map only the picked items to modules.
2. List each module's dependencies (the other modules whose code it imports or calls) and state them in the plan. A module with no dependencies is ready to start; the rest wait in the queue until every module they depend on is merged. If two modules depend on each other, combine them into one module or move the shared part into Wave 0.
3. Check if shared contracts (types, schemas, database models) or shared dependencies (npm packages) are required:
   - If **yes**: Schedule **Wave 0 (Contract Freeze)**.
   - If **no** (modules are completely self-contained): Proceed directly to **Wave 1**.
4. Check that every boundary is disjoint before any worker starts. Compare each pair, including the Wave 0 files and the central files reserved for Wave 2:
   - Compare paths case-insensitively: `app/` and `App/` are the same folder on macOS and Windows.
   - A boundary that contains another overlaps it (e.g. `app/**` contains `app/Features/Navigation/**`).
   - Central entry points (e.g. `App/`, `routes.ts`, `App.tsx`) belong only to Wave 2. Never assign them to a Wave 1 module.

   If two boundaries overlap, narrow them or apply the [Same-File Protocol](#same-file-protocol-working-with-the-same-file).
5. Resolve `maxConcurrentWorkers` (see [Concurrency Setting](#concurrency-setting)) and state the value in the plan.
6. Run `git status --short` in the main workspace. Worktrees contain only committed files, so when it lists anything, ask the user whether to commit it, stash it, or go on without it. Say which of the rule files in step 8 are listed: workers need those, so they must be committed before the swarm starts. Never commit or stash the user's changes without their answer.
7. Record the current branch as `<start-branch>`, then create an integration branch from it to host the unified changes. Name it after the request (e.g. `feat/user-billing`), never a generic name such as `feat/epic-integration`:
   ```bash
   git branch --show-current   # <start-branch>
   git checkout -b feat/<epic-name>
   ```
   If `feat/<epic-name>` already exists, ask the user whether to reuse it or choose another name.
8. Make the repository ready for worktrees:
   - Ignore the worktree folder and the progress file locally, so neither can be committed by accident:
     ```bash
     exclude_file="$(git rev-parse --git-path info/exclude)"
     mkdir -p "$(dirname "$exclude_file")"
     git check-ignore -q .worktrees/any || echo ".worktrees/" >> "$exclude_file"
     git check-ignore -q task-progress.md || echo "task-progress.md" >> "$exclude_file"
     ```
   - Workers need `.agents/project-rules.md`, `.agents/config.json`, `AGENTS.md`, and `CLAUDE.md`. Commit the ones the user agreed to in step 6 to `feat/<epic-name>`. When the project ignores one, do not commit it; copy it into each worktree in Stage 3 instead.
9. Write the [Progress File](#progress-file) with every module set to `queued`.

---

### Stage 2: Wave 0 – Contract Freeze (If Applicable)

1. Dispatch a single worker in the main workspace to implement the shared types, interfaces, and schemas (e.g., `src/types/api.ts` or `src/shared/schema.ts`). Use the brief from `workflows/workflow.md` Stage 2, and add the absolute path of the main workspace as its working directory and the instruction not to commit.
2. If new third-party packages are needed, install them now and commit lockfiles.
3. Once the worker returns `[PASS]`, verify the contracts with `tsc` or linter, and commit them to `feat/<epic-name>`.
4. **Freeze Contract**: Once committed, these files become strictly read-only for Wave 1 workers.

---

### Stage 3: Wave 1 – Parallel Module Execution

For each module whose dependencies are all merged (up to `maxConcurrentWorkers` at a time):

#### 1. Setup Isolated Workspace

- **For Claude Code / Cursor / CLI (Git Worktrees)**:
  ```bash
  git worktree add .worktrees/<module-name> -b agent/<module-name> feat/<epic-name>
  ```
- **For Google Antigravity**:
  Invoke sub-agent with `Workspace: 'branch'`.

A new worktree holds only committed files. Before dispatching the worker:
- Copy in each ignored rule file from Stage 1 step 8.
- Install dependencies inside the worktree from the lockfile, with the project's own package manager (e.g. `npm ci`, `pnpm install --frozen-lockfile`, `composer install`). Skip this when the project has none.
- When the tests need another ignored file, such as `.env`, ask the user before reading or copying it.

#### 2. Dispatch Sub-Agent with Disjoint Brief

Use the [Parallel Module Worker Brief Template](#parallel-module-worker-brief-template) with every placeholder filled in, including the absolute worktree path (`git -C .worktrees/<module-name> rev-parse --show-toplevel`), then set the module's progress row to `running`.

#### 3. Parallel Execution & Monitoring
- Sub-agents run concurrently in their separate file paths.
- Each sub-agent executes `workflows/use.md`, writes code only within its scope, runs `workflows/review.md`, commits to its branch, and returns its `[PASS]` report.

If a worker returns without `[PASS]`, or with an acceptance item under "Not done / not verified", send it back once with the review findings or the open items. If it still fails, set its progress row to `blocked` with the reason, tell the user, and start the next queued module in its slot. Modules that depend on a blocked module stay queued.

When a worker is blocked because a shared contract is missing something or is wrong, do not send it back unchanged. Set its row to `blocked`, show the user the contract change it needs, and once they agree:
1. Wait for the running workers to finish, and merge the ones that pass.
2. Change the contract on `feat/<epic-name>` as in [Stage 2](#stage-2-wave-0--contract-freeze-if-applicable), and update every merged module the change breaks. Commit once the typecheck and tests pass.
3. Bring the change into the blocked worktree: `git -C .worktrees/<module-name> merge feat/<epic-name>`. Do the same for any other unmerged module.
4. Set the row back to `running` and send the worker back with the change described.

#### 4. Merge on Pass & Conflict Handling
As soon as a worker returns `[PASS]`, ask the user about every item under its "Choices to confirm" and record each answer, as `workflows/workflow.md` Stage 3 says, committing `.agents/project-rules.md` on `feat/<epic-name>` unless the project ignores it. When workers running at the same time raise the same choice, ask once and apply the answer to all of them. Send the worker back once for each answer that picks the rule's way.

Then check the branch from the main workspace. `[PASS]` alone does not prove the work was committed, and merging a branch with no commits prints `Already up to date.` and succeeds:
```bash
git status --short                                                # main workspace: no file a worker wrote
git -C .worktrees/<module-name> status --short                    # empty: everything is committed
git log --oneline feat/<epic-name>..agent/<module-name>           # at least one commit
git diff --name-only feat/<epic-name>...agent/<module-name>       # every path is inside the module's boundary
```
If a check fails, do not merge. Send the worker back once to fix it; if it still fails, set the row to `blocked` and tell the user. When a worker wrote in the main workspace, show the user those files before moving or removing them.

When every check passes, merge the branch in the main workspace on `feat/<epic-name>`. Do not wait for the rest of the wave. When several workers pass together, merge them one at a time.
```bash
if ! git merge agent/<module-name> --no-edit; then
  echo "Merge conflict detected on agent/<module-name>! Dispatching AI Merge Resolver..."
  # Invoke AI Merge Resolver sub-agent to reconcile conflict markers
fi
```

If a merge conflict occurs on shared files:
1. **Detect Conflict Markers**: Run `git status` to see conflicting files (`UU <filename>`).
2. **Dispatch AI Merge Resolver**: Spawn a sub-agent with the [AI Merge Resolver Brief Template](#ai-merge-resolver-brief-template).
3. **Resolve & Commit**: The sub-agent inspects `<<<<<<< HEAD`, `=======`, `>>>>>>>` markers, combines both workers' edits without dropping logic, fixes duplicate imports, runs typecheck (`tsc --noEmit`), and stages the resolved file (`git add <file> && git commit --no-edit`).

Once the merge is committed, set the module's progress row to `merged` with the merge commit, then start the next queued module whose dependencies are all merged (see [Concurrency Setting](#concurrency-setting)).

---

### Stage 4: Wave 2 – Integration Gate

Start Wave 2 once all Wave 1 workers have passed and their branches are merged. While any module is `blocked`, do not start it; ask the user how to proceed. Wave 2 merges no `agent/*` branches; each one was already merged in Stage 3 when its worker passed.

#### 1. Central Wiring & Hookup
If central registration is required (Pattern 1: Wave 2 Stitcher):
- Register new routes, component mounts, navigation links, or barrel exports in the central entrypoint, from each worker's "To wire in Wave 2" list.
- Review the wiring with `workflows/review.md`, then commit it to `feat/<epic-name>`.

#### 2. Holistic Verification Gate
Run the project's aggregate verification commands:
```bash
# Typecheck, test, and build
npm run test
npm run build # or tsc --noEmit
```
Confirm all integrated modules function seamlessly together. When a check fails, do not clean up or hand off: dispatch a fix with the brief from `workflows/workflow.md` Stage 2, commit it, and run every check again.

#### 3. Worktree Cleanup & Termination
Remove the worktree and branch of each `merged` module, with `feat/<epic-name>` checked out in the main workspace:
```bash
git worktree remove .worktrees/<module-name> && git branch -d agent/<module-name>
git worktree prune
```
Never add `--force` or use `-D`. Without them, Git refuses to delete uncommitted or unmerged work. When it refuses, keep the worktree and branch, look at what is left with `git -C .worktrees/<module-name> status --short`, and tell the user. Keep the worktree and branch of a `blocked` module until the user says to discard them.

Terminate idle sub-agents via platform tools (`manage_subagents` in Antigravity).

#### 4. Hand Off Integration Branch
Report `feat/<epic-name>` and its verification results to the user. When know-your-code is on, include each module's "Know your code" section, copied in full from the latest report on that code, and write one for the Wave 2 wiring as `coding/references/know-your-code.md` says. Then ask whether to merge it into `<start-branch>`, open a pull request, or keep it as is. Do not merge, push, or delete `feat/<epic-name>` without the user's approval.

---

## Parallel Module Worker Brief Template

When dispatching parallel workers, use this strict boundary brief. Replace `<EVERYDAY_AGENT_DIR>` with the absolute path of the installed everyday-agent skill folder, the folder holding its router `SKILL.md`:

```text
You are an ephemeral module worker running under the everyday-agent swarm workflow.
Assigned Module: <MODULE_NAME>
Working directory: <ABSOLUTE_WORKTREE_PATH>
Branch: agent/<MODULE_NAME>
Integration branch: feat/<EPIC_NAME>
Thinking: <on|off>. When off, skip every instruction starting with "When thinking is on".
Design: <on|off>. When off, read no file under design/ and skip every instruction starting with "When design is on".
Comments: <none|natural|documented|full>. Comment at this level, as coding/references/code-structure.md → "Comment level" says.
Preferred MCP: <server names in order, or none>. When a step needs an MCP tool, use the first one listed that is connected and can do the step. When none can, choose a tool yourself and name it in the report. Never install or connect a server.
Know your code: <on|off>. When on, read <EVERYDAY_AGENT_DIR>/coding/references/know-your-code.md before you report. When off, leave the "Know your code" item out of the report and skip every instruction starting with "When know-your-code is on".
Goal: <THE_GOAL_BEHIND_THE_REQUEST>
Users: <EACH_KIND_OF_USER_THE_MODULE_AFFECTS>
Thinking domains: <MATCHING_DOMAIN_FILES, e.g. features.md, ux.md>
Done means: <PICKED_ITEMS_FOR_THIS_MODULE>. Build only these items; put any other ideas under "Suggested, not built".
Allowed File Boundaries: <DISJOINT_FILE_GLOBS, e.g., src/features/auth/**>
Forbidden Files: ALL files outside your allowed boundaries. DO NOT edit shared contracts, routes.ts, or root configs. The main agent registers your exports and routes in the central files later; list what to register under "To wire in Wave 2".

=== MANDATORY FIRST ACTION ===
Before planning or writing code, you MUST:
1. Run `cd <ABSOLUTE_WORKTREE_PATH> && git rev-parse --show-toplevel && git branch --show-current`. If the output is not your working directory and branch, stop and report it without editing anything.
2. Call read_file on <EVERYDAY_AGENT_DIR>/workflows/use.md.
3. Call read_file on <EVERYDAY_AGENT_DIR>/coding/rules.md, matching <EVERYDAY_AGENT_DIR>/coding/frameworks/<fw>/rules.md files, when Design is on and UI or styles are touched, <EVERYDAY_AGENT_DIR>/design/rules.md, and when Thinking is on, <EVERYDAY_AGENT_DIR>/thinking/rules.md plus the named thinking/domains/ files.
4. Confirm in your first message: "SKILL LOADED: everyday-agent use.md + [other files] (Module: <MODULE_NAME>)".

=== STAY IN YOUR WORKTREE ===
Your shell may start in the main workspace and may return there between commands. Start every shell command with `cd <ABSOLUTE_WORKTREE_PATH> &&`, and use absolute paths under <ABSOLUTE_WORKTREE_PATH> in every file tool. Never write to the main workspace or another worktree.

=== IMPLEMENTATION RULES ===
1. Only create or modify files inside your allowed directory boundary.
2. Code against the shared contracts already committed; do not modify shared contracts.
3. Follow all everyday-agent rules: minimal in-place edits, no _v2 files, reuse design tokens.
4. Run tests for your module.

=== AUDIT GATE (Stage 3 - workflows/review.md) ===
1. Have every applicable rule file in context in full; read from disk only those that are not.
2. Wherever workflows/review.md says `git diff`, run `git diff "$(git merge-base HEAD feat/<EPIC_NAME>)"` inside your worktree. It shows your committed and uncommitted changes together; plain `git diff` is empty once you commit. Run `git status -s` for untracked files.
3. Fix every violation until `[PASS]`.

=== COMMIT ===
After `[PASS]`, commit every file you changed to agent/<MODULE_NAME>, then confirm that `git status --short` prints nothing. Uncommitted work is not merged. Do not merge, push, or switch branches. When sent back for a fix, review and commit again.

=== FINAL REPORT ===
Output ONLY this format, then terminate:
- Status: [PASS], or [BLOCKED] with the reason and what would unblock it when an acceptance item cannot be met inside your boundaries. Never work around a missing contract.
- Commit: <hash from `git rev-parse --short HEAD`>
- Summary of Changes: <brief bullets>
- Files Modified/Created: <file paths>
- Tests/Verification: <commands run and results>
- everyday-agent Review Verdict: <review checklist, or short review for a one-file change>
- To wire in Wave 2: <each export, route, or component to register, with its file path, or "none">
- Not done / not verified: <unfinished or unchecked acceptance items, or "none">
- Choices to confirm: <each place you kept the project's existing way over a rule, or picked between two rules, that `.agents/project-rules.md` → "Decisions" does not settle, or "none">
- Suggested, not built: <ideas outside acceptance items, or "none">
- Know your code: <the section, written as coding/references/know-your-code.md says>
```

---

## AI Merge Resolver Brief Template

When Git reports a merge conflict on a shared file while merging a passed branch, dispatch an AI Merge Resolver sub-agent using this brief:

```text
You are an AI Merge Resolver running under the everyday-agent swarm workflow.
Working directory: <ABSOLUTE_MAIN_WORKSPACE_PATH>. Start every shell command with `cd <ABSOLUTE_MAIN_WORKSPACE_PATH> &&` and use absolute paths under it. Never write to a worktree.
Target Conflicted Files: <LIST_OF_CONFLICTED_FILES>
Incoming Branch: <INCOMING_BRANCH>
Base Branch: <BASE_BRANCH>

=== MANDATORY RESOLUTION PROTOCOL ===
1. READ CONFLICTED FILES:
   - Call read_file on each conflicted file.
   - Locate every `<<<<<<< HEAD`, `=======`, and `>>>>>>>` marker.

2. UNDERSTAND BOTH INTENTS:
   - Examine what HEAD introduced (existing changes on integration branch).
   - Examine what incoming branch introduced.
   - Under everyday-agent rules, NEVER drop either worker's working code or features.
   - Unify both changes cleanly in-place.
   - Deduplicate shared imports and ensure consistent naming.
   - Remove ALL conflict markers completely.

3. VERIFY RESOLUTION:
   - Run typecheck (e.g. `npx tsc --noEmit`) to verify zero semantic or typing errors.
   - Run project tests.
   - Run `git diff` to ensure the resolution is clean and minimal.

4. COMMIT RESOLUTION:
   - Run `git add <conflicted-files>`
   - Run `git commit -m "chore(merge): resolve conflicts between <BASE_BRANCH> and <INCOMING_BRANCH>"`

5. REPORT:
   - Report Status: [RESOLVED]
   - Summary of how conflicts were unified.
   - Verification test results.
```

---

## Common Mistakes

| Mistake | Correction |
|---|---|
| Running multiple sub-agents in the same working directory | Always allocate isolated Git worktrees (`git worktree add`) or branch workspaces (`Workspace: 'branch'`) |
| Allowing parallel workers to edit shared routers or `App.tsx` | Central registration files belong strictly to Wave 2 (Integration Gate) |
| Parallel workers modifying `package.json` concurrently | Install dependencies once during Wave 0 (Contract Freeze) |
| Creating a worktree before `.worktrees/` is ignored | Add it to the local exclude file in Stage 1, so `git add` in the main workspace never stages a worktree |
| Forgetting to remove worktrees after completion | Run the Wave 2 cleanup for each merged module |
| Forcing cleanup with `--force` or `-D` | Use `git worktree remove` and `git branch -d`; when Git refuses, keep the work and tell the user |
| Merging because the worker said `[PASS]` | Check that its worktree is clean and its branch has commits first; an empty branch merges without an error |
| Sending a brief without the worktree path | Give the absolute path; a sub-agent's shell starts in the main workspace |
| Exceeding API token limits | Set `maxConcurrentWorkers` to a number to cap concurrent workers (the default `"auto"` has no cap); queue additional modules until a worker finishes |
| Leaving passed branches unmerged until the whole wave finishes | Merge each `agent/<module-name>` branch as soon as its worker returns `[PASS]` |
| Starting a module before the modules it depends on are merged | Keep it queued until every dependency is merged, then branch its worktree from the updated integration branch |
| Giving two workers overlapping boundaries, such as `app/**` and `App/**` | Compare boundaries case-insensitively, including parent folders, before Wave 1 starts |
| Adding a new progress row when a module's status changes | Edit the module's existing row in place; keep one row per module |
| Leaving a failed worker holding its slot | Send it back once with the review findings; if it fails again, mark it `blocked`, tell the user, and give its slot to the next queued module |

