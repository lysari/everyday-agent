# Everyday Review

## Overview

Perform a post-implementation compliance review on the current session's work. Call this skill immediately after an agent completes writing, editing, or refactoring code or UI, before presenting the task as complete to the user.

The reviewer never works from a summary or from assumptions. It must have **the full text of every applicable rule file in context** (see step 2), extract every checkable rule, inspect the actual session changes (`git diff`, modified/created files, commands executed, scratch files), and evaluate compliance rule by rule as a structured checklist.

## When to use

- **Automatic post-implementation gate**: Run immediately after finishing a code or UI implementation task, before saying "Done" or asking the user to review.
- **On-demand session audit** (`workflows/review.md`): When the user asks to review the session's work, verify compliance, or check if any rules were skipped.
- **Targeted skill review** (`/everyday-agent:agents review against <file>`): When auditing against a specific rule file (e.g. `coding/rules.md`, `workflows/use.md`).

## Short review for a one-file change

When the change edits one existing file and creates no file, run this instead of the full procedure:

- Check the diff against `coding/rules.md` and the framework files whose row matches that file, loading them as step 2 says.
- Run `git status -s` to confirm no other file changed, and check the diff for debug output and commented-out code.
- Write the new code list from step 3 and check each item.
- When thinking is on, picture each kind of user on the changed screen or output, as `thinking/rules.md` → "Picture it" says, with the domain files the task matches. Mark `[ ] FAIL` when something would look odd, missing, or pointless to them.
- Report only the new code list, the picture-it result when thinking is on, the `[ ] FAIL` and `[!] SKIPPED` items and the verdict. Never output the full checklist for it.
- When the change handles input, files, permissions, auth, outbound requests, logs, or dependencies, run the full procedure.

---

## Procedure

### 1. Identify all skills used or applicable

Scan the session context, project root, and modified files to list every skill that governed or should have governed the work:

1. **Active session skills**: Any skill loaded, mentioned, or invoked during the session (e.g. `coding/rules.md`, `workflows/use.md`).
2. **Project- and diff-matching framework rules**: Check both project root files AND all file extensions created or modified in `git status -s` against the table in `coding/rules.md`. Projects routinely match multiple rows:
   - If any `.css`, `.scss`, `.sass`, or `.less` file was created or modified, `coding/frameworks/css/rules.md` is **mandatory** in the review list.
   - If `tsconfig.json` or any `.ts`/`.tsx` file was modified, `coding/frameworks/typescript/rules.md` is **mandatory**.
   - If `angular.json` is present or any Angular component/service was touched, `coding/frameworks/angular/rules.md` is **mandatory**.
   - Never stop after the first framework match. Every matching row must be included.
3. **Reference files**: Any topic reference files relevant to the changes made (e.g., `file-organization.md`, `naming.md`, `code-structure.md`, `change-scope.md`, `cleanup.md`, `project-hygiene.md`, `security.md`, `database.md`). When thinking is on, `thinking/rules.md` and every domain file it matches are **mandatory** for every review. If any screen, component, layout, or stylesheet was created or modified, `coding/references/design.md` is **mandatory**. If any migration or schema file was created or modified, `coding/references/database.md` is **mandatory**.
4. **Project rules & instructions**: `.agents/project-rules.md`, `AGENTS.md`, and `CLAUDE.md`.

### 2. Load the full rule files

Every file below must be in context in full. Skip reading a file that already is. Read it from disk, start to finish, when any of these is true:

- You have not read it in this context, or read only part of it.
- The conversation was compacted or summarised after you read it.
- The file changed on disk after you read it.
- You are not sure its full text is still in context.

Files to have in context:
- `coding/rules.md` and every workflow file used in the session (e.g. `workflows/use.md`), plus `SKILL.md` for any other skill identified above.
- Every relevant file under `coding/references/` and `coding/frameworks/`.
- When thinking is on, `thinking/rules.md` and every file under `thinking/domains/` whose row matches.
- `.agents/project-rules.md` if present.

Extract every explicit rule, directive, "Always", and "Never" instruction into a list of verification criteria.

> [!IMPORTANT]
> If `AGENTS.md` or `CLAUDE.md` sets a rule that contradicts a skill, follow the project's rule.

### 3. Collect ground-truth session changes

Gather the exact footprint of what the agent did in the session:

1. **Git status & diff**:
   - Run `git status -s` to list all modified, staged, unstaged, and untracked files.
   - Run `git diff` and `git diff --cached` to inspect the exact additions and deletions.
2. **File lifecycle checks**:
   - Inspect newly created files: Were they necessary? Did an existing file or helper already exist?
   - Inspect deleted or replaced code: Was old code cleaned up in place, or left commented out / suffixed (`_old`, `New`, `V2`)?
3. **Hygiene checks**:
   - Check for leftover debug statements (`console.log`, `print`, `debugger`, `dump`).
   - Check for section banners or divider comments (e.g. `// Handlers`, `// State`, `/* Styles */`, `<!-- Section -->`) and restating comments in the new or changed lines.
   - Check that each new comment says something the name and signature cannot, and that no useful existing comment was deleted or moved to `docs/`.
   - Check that a `docs/` folder created in this change has a `docs/.gitignore` holding only `*`.
   - Check for temporary/scratch files, test artifacts, or leftover scripts.
   - Check for hardcoded secrets, environment variables, or bypasses of validations/guards/tests.
   - When the change handles input, files, permissions, auth, outbound requests, logs, or dependencies, check it against every rule in `coding/references/security.md`.
4. **New code list**: From the diff and every untracked file, tests included, write down each item below. Search the project for the counts; never estimate them.
   - Each new named function or method: its name, and how many places call it. Mark `[ ] FAIL` when the name is not a verb phrase, e.g. `monthlyStats` instead of `sumMonthlyStats`; a question such as `isPaid` passes for a function that returns a boolean. Mark `[ ] FAIL` when fewer than 3 places call it, and move its code into its caller. A function the request names, one that does what the request asks for and is called from outside the change, an entry point the framework calls, a renamed or rewritten existing function, and a function written to follow `coding/references/code-structure.md` → "Size and shape" (a split step, one of two functions written in place of a flag, the step those two share) are not new helpers; skip the caller count for them. For a split step, also write which of the three reasons in that section applies to the function it came from. Mark it `[ ] FAIL` when none applies or when that section says never to split it out, and move its code into its caller.
   - Each new loop, or call that runs a function over a list: what it goes through. Mark `[ ] FAIL` when that is a fixed list written in the code, and write each item out. Data whose count changes at runtime passes.
5. **Sense check**: When thinking is on, write the goal behind the request, each kind of user, and each place the change shows up, as `thinking/rules.md` and every domain file it matches say. Search the project for the places; never list them from memory. For each user and place, read the code that serves it and write what that user sees. Mark `[ ] FAIL` when a place goes against the goal, when something would look odd, missing, or pointless to that user, or when a wrong result is covered in one place instead of fixed where it comes from.

### 4. Evaluate each rule as a checklist

Compare the actual changes against every extracted rule, reading the rule's own text each time. Mark every rule with one of four statuses:

- `[x] PASS`: The rule was strictly followed. Provide concise evidence (file and line numbers).
- `[ ] FAIL`: The rule was violated. Provide file path, line number, offending snippet, and the specific rule text broken.
- `[!] SKIPPED`: The rule applied to the work done, but the agent omitted or skipped it (e.g. forgot to check existing helpers, wrote a colour literal instead of its token, didn't remove scratch files).
- `[-] N/A`: The rule does not apply to the changes made in this session (e.g. no stylesheets modified for a backend-only change).

### 5. Generate the review report

Output the review formatted as a clear checklist:

```markdown
# everyday-agent Review: <Task Name / Description>

## 1. Rule Files Checked
| Skill / File | Path | Status |
|---|---|---|
| everyday-agent | `skills/agents/coding/rules.md` | In context |
| coding/change-scope | `skills/agents/coding/references/change-scope.md` | In context |
| coding/cleanup | `skills/agents/coding/references/cleanup.md` | Read from disk |
| ... | ... | ... |

## 2. Changes Inspected
- Modified: `path/to/file1.ts` (+12, -4)
- Created: `path/to/file2.ts` (+35)
- Untracked / Scratch: none

## 3. New Code
| New item | File:Line | Callers / goes through | Status |
|---|---|---|---|
| function `formatTotal` | `src/stats.ts:12` | 4 callers | `[x] PASS` |
| function `monthlyStats` | `src/stats.ts:30` | 1 caller, not a verb | `[ ] FAIL` |
| function `sumRefunds` | `src/stats.ts:38` | 1 caller, split: 60-line function | `[x] PASS` |
| loop | `src/stats.ts:41` | records from the server | `[x] PASS` |

## 4. Compliance Checklist

### Core Rules (everyday-agent)
- [x] Search before creating: Verified no existing helper for X existed ([file.ts:20](file:///...))
- [x] In-place edit: Replaced old logic directly; no `_old`, `New`, `V2`, or commented-out code
- [x] Single concept, single name: No duplicate mapping or renamed proxy models
- [x] No section banners or redundant comments: Zero banner dividers or restating comments; each comment says what the name and signature cannot; useful existing comments kept (code-structure.md)
- [x] Docs folder: new `docs/` created with `docs/.gitignore` holding `*` (code-structure.md)
- [x] Guards & validations preserved: No guards, permissions, or tests disabled
- [x] No secrets in source: Environment variables used properly
- [x] Security: Input validated and parameterised, ownership checked on the server, nothing sensitive logged (security.md)
- [x] Cleanup completed: No leftover debug statements, unused imports, or scratch files
- [x] Minimal abstraction: No unnecessary helper created (<3 call sites, split steps aside)

### Topic & Framework Rules
- [x] Scope: Kept diff minimal to solve only the request ([change-scope.md](file:///...))
- [x] Feature list: Built only the items the user picked; no unlisted screen, setting, endpoint, or background behaviour (change-scope.md)
- [ ] Code structure: Function `calculateStats` exceeds 50 lines without sub-helpers ([file.ts:104](file:///...))
- [-] CSS / Styling: N/A (no styles changed)

### Design Rules (design.md) *(if UI touched)*
- [!] Design tokens: Hardcoded `color: #1a73e8` instead of using the project's colour token ([card.component.html:15](file:///...))

## 5. Discrepancies & Violations
| Status | File:Line | Violated / Skipped Rule | Remediation |
|---|---|---|---|
| `[ ] FAIL` | `src/stats.ts:104` | Function size limit (code-structure.md) | Break helper logic into smaller focused functions |
| `[!] SKIPPED` | `src/card.html:15` | Never write a colour literal (design.md) | Replace `#1a73e8` with the `brand` colour token |

## 6. Verdict
- **[ACTION REQUIRED]**: 1 violation, 1 skipped rule. Fix discrepancies before marking done.
*(or **[PASS]**: All skills satisfied. Work is clean and compliant.)*
```

### 6. Remediate findings

- If any item is marked `[ ] FAIL` or `[!] SKIPPED`:
  - Perform the immediate in-place remediation to fix the violations.
  - Re-verify the amended diff against the checklist.
  - Report the final clean state to the user.

---

## Common mistakes

| Mistake | Fix |
|---|---|
| Checking against remembered rules whose file text is not in context | Read the file from disk first, as step 2 says |
| Auditing only the primary framework (e.g., checking only Angular but skipping CSS rules when styles were touched) | Inspect `git status -s` file extensions against all rows in `coding/rules.md`; include every matching framework in the Step 1 review list |
| Giving a vague high-level "looks good" text | Output an explicit checklist with `[x]`, `[ ]`, `[!]`, and `[-]` for every rule |
| Ignoring silent skips | If a rule applies to the work (e.g. check existing callers, remove debug code) and wasn't done, mark it `[!] SKIPPED` |
| Overriding project instructions | `AGENTS.md` and `CLAUDE.md` always take precedence over skill rules |
| Flagging pre-existing code violations | The review applies strictly to code written or modified in the current session; note pre-existing issues separately without failing the session |
| Leaving scratch files or debug logs behind | Check untracked files and git diff for temporary files or console prints before approving |

