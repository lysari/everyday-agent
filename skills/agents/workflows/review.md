# Everyday Review

Post-implementation compliance gate. Run immediately after finishing any code or UI change, before reporting done or asking the user to test. Never review from memory or a summary: have the **full text of every applicable rule file in context**, inspect ground-truth changes (`git status`, `git diff`), and evaluate compliance rule by rule.

## Short review for a one-file change

When the change edits one existing file and creates no file, run this instead of the full procedure:

- Check the diff against `coding/rules.md` and the framework files whose row matches that file (loading them as step 2 says).
- Run `git status -s` to confirm no other file changed, run the ignored-files check from step 3, and check the diff for debug output and commented-out code.
- Write the new code list from step 3 and check each item.
- When thinking is on, picture each kind of user on the changed screen or output (`thinking/rules.md` → "Picture it" + matching domain files). Mark `[ ] FAIL` when something would look odd, missing, or pointless to them.
- Report only the new code list, the picture-it result (when thinking is on), `[ ] FAIL` / `[!] SKIPPED` items, and the verdict. Never output the full checklist.
- When the change handles input, files, permissions, auth, outbound requests, logs, or dependencies, run the full procedure.

---

## Procedure

### 1. Identify all applicable rule files

Inspect the project root and every file created or modified in `git status -s`:

1. **Core & workflow**: `coding/rules.md` and any workflow/skill file active in the session.
2. **Framework rules**: Match both project root files and all modified/created file extensions against the Framework rules table in `coding/rules.md`. Include **every** matching row (never stop at the first match).
3. **Reference files**: Include every `coding/references/*.md` file whose topic the diff touches. Mandatory triggers:
   - When design is on and any screen, component, layout, or stylesheet changed → `design/rules.md` (plus `design/references/reference-images.md`, `color.md`, `shadows.md`, `cards.md`, `navigation.md`, `forms.md`, `typography.md`, `platforms.md`, `materials.md`, `components.md`, `icons.md`, or `motion.md` if those topics were touched).
   - Any migration or schema file changed → `coding/references/database.md`.
   - Any input, files, permissions, auth, outbound requests, logs, or dependencies touched → `coding/references/security.md`.
   - When thinking is on → `thinking/rules.md` and every matching `thinking/domains/*.md`.
4. **Project rules**: `.agents/project-rules.md`, `AGENTS.md`, and `CLAUDE.md` (project instructions override conflicting skill rules).

### 2. Load the full rule files

Every file identified in step 1 must be in context in full. Skip reading a file that already is; read it from disk start to finish if it was never read, only partially read, the conversation was compacted/summarised since reading, the file changed on disk, or you are unsure it is still in context. Extract every explicit rule, "Always", and "Never" directive.

### 3. Collect ground-truth changes

1. **Git status & diff**: Run `git status -s`, `git diff`, and `git diff --cached` to inspect all modified, staged, unstaged, and untracked files. Apply rules strictly to code written or modified in this session; note pre-existing issues separately without failing the session. Code the session moved, renamed or split counts as modified.
   - A `.agents/project-rules.md` → "Decisions" entry that keeps the project's way for moved, renamed or split code wins over the line above: check that code against the project's way, e.g. `shared types: keep each type in its own module`.
2. **Hygiene & lifecycle**: Verify newly created files were necessary, replaced code was deleted in place, no debug logs/scratch files/section banners/commented-out code/hardcoded secrets/disabled guards were left behind, new comments match the resolved comment level (`coding/references/code-structure.md` → "Comment level"), useful existing comments were kept, and no `docs/` file was written to explain code.
3. **Ignored files**: Run `git status --short --ignored` and compare it with the list saved in `workflows/use.md` Stage 1. Mark `[ ] FAIL` when an entry ignored before the task now shows as untracked (`??`) and the task did not ask for it, e.g. a folder's own ignore file was deleted and the folder's files now show as untracked. Restore the ignore rule before reporting. An ignored entry that is only gone or rebuilt passes, e.g. a build output or cache folder a build or clean command removed.
   - When no list was saved, e.g. a review the user asked for on its own, list every ignore file the change deletes or edits with `git diff --name-status <base> -- ':(glob)**/.gitignore'`, where `<base>` is `HEAD` for uncommitted work or the merge base with the main branch for a branch review. Mark `[ ] FAIL` when files under that ignore file's folder now show as untracked and the task did not ask for it.
4. **New code list**: From the diff and every untracked file (tests included), search the project for exact counts (never estimate) and list:
   - Each new named function or method: its name and caller count. Mark `[ ] FAIL` if the name is not a verb phrase (a boolean question like `isPaid` passes). Mark `[ ] FAIL` if fewer than 3 places call it, and inline it into its caller. Skip caller count for: a function the request names, one that does what the request asks and is called from outside the change, a framework entry point, a renamed/rewritten existing function, or a split step / flag-replacement pair written per `coding/references/code-structure.md` → "Size and shape" (for a split step, state which of the three reasons applies; mark `[ ] FAIL` if none applies or that section forbids splitting it, and inline it).
   - Each new loop or list-iteration call: what it iterates over. Mark `[ ] FAIL` if it iterates over a fixed literal list written in code (write each item out instead). Runtime-sized data passes.
5. **Sense check**: When thinking is on, write the goal behind the request, each kind of user, and each place the change shows up (`thinking/rules.md` + matching domain files; search the project, never list from memory). Read the code serving each user/place and write what they see. Mark `[ ] FAIL` if a place conflicts with the goal, looks odd/missing/pointless, or patches a wrong result instead of fixing its source.

### 4. Evaluate each rule

Mark every extracted rule against the actual diff with one status:
- `[x] PASS` — followed (cite `file:line`).
- `[ ] FAIL` — violated (cite `file:line`, offending snippet, broken rule).
- `[!] SKIPPED` — applicable rule was omitted.
- `[-] N/A` — does not apply to this diff.

### 5. Generate the review report

```markdown
# everyday-agent Review: <Task Name>

## 1. Rule Files Checked
| Skill / File | Path | Status |
|---|---|---|
| <name> | `<path>` | In context / Read from disk |

## 2. Changes Inspected
- Modified / Created / Untracked: `<path>` (+N, -M)

## 3. New Code
| New item | File:Line | Callers / goes through | Status |
|---|---|---|---|
| `<fn or loop>` | `<file:line>` | `<count or runtime data>` | `[x] PASS` / `[ ] FAIL` |

## 4. Compliance Checklist
Group by rule file (Core Rules, Topic & Framework Rules, Design Rules when design is on and UI touched). One line per checked rule with `[x]`, `[ ]`, `[!]`, or `[-]` and `file:line` evidence.

## 5. Discrepancies & Violations
| Status | File:Line | Violated / Skipped Rule | Remediation |
|---|---|---|---|
| `[ ] FAIL` / `[!] SKIPPED` | `<file:line>` | `<rule>` | `<fix>` |
*(or "None.")*

## 6. Verdict
- **[PASS]** (or **[ACTION REQUIRED]**: `<count>` violations/skips)
```

### 6. Remediate findings

If any item is `[ ] FAIL` or `[!] SKIPPED`, fix it in place, re-verify the amended diff against the checklist, and report only once the verdict is `[PASS]`.
