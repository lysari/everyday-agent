# Everyday Use

## Overview

Execute software and UI engineering tasks through the complete, end-to-end everyday-agent lifecycle. It coordinates two interconnected disciplines into a single workflow:

1. **`coding/rules.md`**: Write minimal, clean, maintainable code following strict hygiene and framework rules, and accessible UI with colour tokens and inline sizes through `coding/references/design.md` whenever user interfaces or styling are touched.
2. **`workflows/review.md`**: Conduct a mandatory post-implementation compliance review against the full text of the rule files before considering the task complete.

```
       [ Stage 1: Preparation ]
                   │
                   ▼
       [ Stage 2: Implementation ]
        ├─ Core Logic: everyday-agent
        └─ UI / Styling: coding/references/design.md
                   │
                   ▼
       [ Stage 3: Post-Implementation Gate ]
        └─ Compliance Audit: workflows/review.md
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
   [FAIL / SKIP]            [PASS]
   Fix in-place & re-audit    Mark Done & Report
```

---

## When to use

- **Primary default for coding tasks**: Use whenever writing, editing, or refactoring code or creating UI features.
- **Fullstack and UI features**: Where both backend/logic and frontend/styles are created or altered.
- **Autonomous workflows**: Guarantees that code is not only written well, but strictly audited against the project's standards before finishing.

---

## The 3-Stage Lifecycle

### Stage 1: Preparation & Rule Discovery

Before modifying or writing any file:

1. **Determine Task Scope & Project Maturity**:
   - Is this logic/backend-only, UI/frontend-only, or fullstack?
   - Check if the project is a newly created, template-generated, or freshly scaffolded repository versus an established codebase. In a newly scaffolded project, never preserve CLI starter boilerplate, placeholder files, or co-located demo tests as legacy code; purge or restructure them immediately to conform to everyday-agent rules.
   - If UI is touched, `coding/references/design.md` applies.
   - If the request asks to build a page, screen, feature, or module without listing its parts and no picked feature list came with it, propose the list and wait for the user's pick, as `coding/references/change-scope.md` → "Confirm the feature list first" says.
   - When thinking is on, answer the goal, people, reach, picture-it, and doubt questions before building, and show the user the goal and the kinds of user in one or two lines, as `thinking/rules.md` and every domain file it matches say.
2. **Detect Matching Frameworks**:
   - Check the project root and every file type to be touched against the "Framework rules" table in `coding/rules.md`, and read every matching row. A project routinely matches several rows; never stop at the first match.
3. **Read Project Overrides & Onboarding**:
   - Check for `.agents/project-rules.md`, `AGENTS.md`, or `CLAUDE.md`.
   - **If no project rules exist**: The repository has not yet been profiled for everyday-agent. Stop before implementing and follow `workflows/init.md`: profile the codebase, ask the user to keep the current structure or restructure it to follow the everyday-agent rules (on restructure, ask about each difference, always offering "Keep current"), and generate `.agents/project-rules.md` from the answers. Start the task only after the file exists.
4. **Precedence Hierarchy**:
   - **Level 1 (Highest)**: Project instructions (`AGENTS.md` / `CLAUDE.md`).
   - **Level 2**: Project-specific rules (`.agents/project-rules.md`).
   - **Level 3**: `coding/rules.md` core, framework files, and topic references.

---

### Stage 2: Implementation

Read the skill files and follow them. This skill does not restate their rules, so never work from a summary of them.

1. **Code**: `coding/rules.md`, every framework file whose row matches, and the `coding/references/` file for each topic the change touches, as its "References" table lists.
2. **UI and styles**: `coding/references/design.md` whenever a screen, component, layout, or stylesheet changes.

---

### Stage 3: Verification Gate & Remediation (`workflows/review.md`)

Do **not** present the task as done or ask the user to test until `workflows/review.md` has run and its verdict is `[PASS]`. Read `workflows/review.md` and follow its procedure, fixing every `[ ] FAIL` and `[!] SKIPPED` item in place before you conclude. A change that edits one existing file and creates no file gets its short review.

---

## Workflow Checklist

Before declaring any coding or UI task complete, confirm:

- [ ] Identified all applicable rules (`coding/rules.md`, frameworks, references, `coding/references/design.md` if UI).
- [ ] Built only the picked feature items, and listed other ideas under "Suggested, not built".
- [ ] Searched for existing code/utilities before adding new files or helpers.
- [ ] Edited existing code in place without leaving `_old`, `New`, `V2`, or commented-out remnants.
- [ ] Kept code clean of section banners and restating comments.
- [ ] Read colours from colour tokens and wrote sizes inline if UI was built or changed.
- [ ] Cleaned up all scratch files, debug logs, and unused imports.
- [ ] Executed `workflows/review.md` with every applicable rule file in context in full.
- [ ] Fixed any violations discovered during review.
- [ ] Output the review (the full checklist, or the short review for a one-file change) with verdict `[PASS]`.

---

## Common Mistakes

| Mistake | Correction |
|---|---|
| Stopping after writing code without running `workflows/review.md` | `workflows/review.md` is a mandatory gate; never conclude without the review checklist |
| Hardcoding colors instead of colour tokens, or wrapping a size in a token | Read colours from the palette; write sizes, spacing and type values on the element |
| Leaving `_old` files or commented-out backup code | Delete replaced code completely in the same edit |
| Skipping framework rules | Check the project root against the "Framework rules" table in `coding/rules.md` and read every matching file before coding |
| Working from a summary of the rules | Read `coding/rules.md` and its matching framework and reference files themselves; this skill only points to them |
| Reviewing against rules whose file text is no longer in context | Read those files from disk again during Stage 3, as `workflows/review.md` step 2 says |
| Leaving review failures unfixed | Fix every `[ ] FAIL` and `[!] SKIPPED` immediately before reporting done |

