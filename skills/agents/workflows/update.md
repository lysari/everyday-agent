# Everyday Update

## Overview

Turn what the user said into one checkable line in the right `coding/rules.md`, `design/rules.md`, or `thinking/rules.md` file, and leave the skill, the project's rules and memory saying the same thing. Never edit the project's `AGENTS.md` or `CLAUDE.md`.

"Updating the coding rules" below decides placement and wording; the procedure applies it.

`coding/rules.md` exists to make an agent write code the way a careful, experienced developer would, in any language and framework, and build UI the way a careful designer and developer would, in any UI technology and visual style. Every rule you add serves that goal.

This skill works in any project. When you change it, write no framework, project, component, color or file name from the project you are in, e.g. "a caller that sets the option explicitly", never a real component of this repo.

## Modes

- **With a rule** (`/everyday-agent:agents from now on <rule>`): add or change that rule.
- **No rule** (`workflows/update.md`): take the rules from the current session only. Collect each correction, complaint or "why didn't you…" question the user gave in this conversation, e.g. "why docs not put all API that user can test?" → a docs playground rule, "why is this button a different blue from the others?" → a reuse-design-values rule in `design/rules.md`. Run step 1 on each one; only the ones that pass go on to step 2. Do not ask which to add. Never pull rules from `AGENTS.md`, `CLAUDE.md` or memory that the user did not raise in this session.

## Procedure

1. **Decide whether it changes the skill.** Write a rule only for a correction that is a general coding or UI habit no line covers yet. Test it: picture a project in another language and framework, and for a UI rule another UI technology and visual style, and ask whether following the rule there makes the agent work the way a careful developer, or for UI a careful designer and developer, would. A generic rule passes only on yes; a technology rule passes only on yes for every project on that technology. Write nothing for:
   - A correction an existing line in `coding/rules.md` already covers. You missed the rule; it does not need a new one, e.g. you skipped a caller check the skill already asks for, or added a new color when the skill already says to reuse the project's design values.
   - A fix to this session's bug or a choice for one feature or screen, e.g. which way a counter should roll, which icon a button shows.
   - A rule for one brand, feature or project, e.g. a project's own folder, alias, helper, colors, fonts or component names. It goes to that feature's skill or the project's `.agents/project-rules.md`, never `coding/rules.md`.
   When no correction passes, change no file, bump no version, run no test, and report each correction with the reason it was skipped.
2. **Place it.** About how the agent understood the goal, the people who use the result, or what else the change reaches, not how it wrote code → `thinking/rules.md` when it holds for every kind of task, otherwise the matching `thinking/domains/<domain>.md`; a new domain file gets its row in the "Domains" table of `thinking/rules.md` in the same edit. Holds for every project on one technology and names its path, suffix, API or tool → `coding/frameworks/<technology>/rules.md`, in the section for its topic. About UI screens, components, layout, styles, accessibility, feedback, icons, motion, or reference images → `design/rules.md` (or `design/references/reference-images.md`, `color.md`, `shadows.md`, `cards.md`, `navigation.md`, `forms.md`, `typography.md`, `platforms.md`, `materials.md`, `components.md`, `icons.md`, `motion.md` when specific to those topics). Otherwise → the generic file from the References table in `coding/rules.md`. A correction that holds both a coding habit and a UI habit becomes two lines.
   - Create a `coding/frameworks/<technology>/` folder, a `coding/references/` file, or a `design/references/` file only when a correction for it passes step 1, and add its row to the matching table in `coding/rules.md` or `design/rules.md` in the same edit. Never write rules ahead of time.
3. **Search before writing.** Grep this skill's `coding/`, `design/`, and `thinking/` folders, `.agents/project-rules.md`, `AGENTS.md` and the memory folder for the topic.
   - Same rule exists → tighten that line in place.
   - Contradicts a line → replace it. Never keep the old line next to the new one.
   - Read `git status` first; build on uncommitted edits, not on HEAD.
4. **Ask before writing** with one AskUserQuestion when any of these is true:
   - The scope is unclear: which folders, files, screens or components the rule covers.
   - The user named no exceptions, but existing code or UI would break the rule in a way they might want to keep.
   - It reverses a rule set within the last week (check `git log -p` on the file and the memory `modified` date).
5. **Word it as a check.** Name what it covers, say "do" or "never", give one example in backticks. No "prefer", "try", "where possible", "looks good", and no "unless" clause. A real exception becomes its own line.
   - Write the habit behind the correction, not the session's bug. The rule and its example name no component, value, color, screen or bug from this session, e.g. "a caller that sets the option explicitly", not "the date picker that passes `weekStart`"; "a button that sets its own color", not "the save button that uses `#1a73e8`".
6. **Sync the sources.**
   - `AGENTS.md` wins over the skills and you never edit it. If it says something different, tell the user and write the rule so it does not contradict it.
   - If a `feedback` memory holds the same rule, cut the memory down to what is not in the repo (the why, the date) and point at the rule.
7. **Bump** the patch number of `metadata.version` in the router `SKILL.md`, e.g. `2.0.0` → `2.0.1`. In the plugin repository, set the same version in `.claude-plugin/plugin.json`, every `version` in `.claude-plugin/marketplace.json`, and the root `plugin.json`.
8. **Check.** Grep the changed generic files for technology terms (framework names, framework-only folder paths, file suffixes), and the changed framework files for project-only names, colors and fonts. Move every hit.
9. **Test.** Run two dry-run subagents in parallel on a small task that tempts the rule, a UI task for a design rule: one told to use `coding/rules.md`, one told not to. Neither edits files. The rule passes when only the agent using `coding/rules.md` follows it.
10. **Report.** Each correction with its file and step 1 decision (written, or skipped and why), the diff per file, the test result, and any existing code or UI that breaks a new rule (list it, do not fix it).

## Updating the coding rules

These rules are for any project. They are not fixed to one language or framework. Follow these guidelines when you add to or change them.

- **Keep `coding/rules.md` and the files under `coding/references/` language-neutral.** Do not put a language, framework, folder layout, file suffix, or tool name in them (for example Angular, Firebase, TypeScript, `src/app/`, `.scss`). A short example in a neutral word is fine; a rule that only works with one technology is not.
- **Put each technology's rules in its own folder** at `coding/frameworks/<name>/rules.md`, one folder per technology (`angular`, `firebase`, `django`), never one per combination. A project loads every folder that matches.
- **Write a framework rule so it holds for every project on that technology.** Never name a project's own folders, aliases, helpers or tools in it. Those go in that project's `.agents/project-rules.md`.
- **Never edit a project's `AGENTS.md` or `CLAUDE.md`.** They belong to the project's owner.
- **Register each technology in the "Framework rules" table in `coding/rules.md`**, keyed on a file an agent can check at the project root (for example `angular.json`, `pyproject.toml`). Never load a framework file without a matching row.
- **Move a rule into a framework file when it names a technology-only path, suffix, API, or tool.** Move it back into a generic file only after you can word it with no technology terms.
- **Put a technology's exclude entries under `frameworks.<name>` in `coding/references/review-excludes.json`**, not in the top-level lists.
- **Check before you finish.** Grep the generic files for technology terms (framework names, language-only syntax, folder paths, file suffixes), and the framework files for project-only names. Rewrite or move every hit.
- **Keep the form of the rules.** Write each rule as an instruction an agent can follow and check. Do not add vague guidance or exceptions that reopen the rule.
- **Test a changed rule.** Run a subagent on a small task with and without the skill, and compare the results, before you call the change done.

## Common mistakes

| Mistake | Fix |
|---|---|
| UI rule written into a coding reference, or coding habit into `design/rules.md` | Pick the file by topic from `coding/rules.md` or `design/rules.md` |
| New rule added, contradicting line left in place | Replace the old line in the same edit |
| Rule lands in a skill, AGENTS.md still says the opposite | AGENTS.md wins; tell the user, never edit it |
| Same rule kept in memory and in a skill | Memory keeps only the why |
| "Never X unless it matters", "use consistent spacing where it looks right" | Ask for the exception and write it as its own line; name the check, e.g. `never write a spacing value the project's design values do not define` |
| Technology path in a generic file | Move it to `coding/frameworks/<technology>/rules.md` |
| Project's own folder, helper, colors, fonts or components in a skill file | Move them to the project's `.agents/project-rules.md` |
| New file added, no row in `coding/rules.md` | Add the row in the same edit |
| Rule about the goal, the users, or what else a change reaches written into `coding/` | Put it in `thinking/rules.md` or its domain file |
| Version not bumped, test skipped | Steps 7 and 9 are part of done when a file changed |
| No-rule run lists AGENTS.md or memory rules and asks which to add | Use only this session's corrections, and decide each with step 1 |
| Every correction turned into a rule | Step 1 skips the ones a rule already covers, the one-off fixes and the feature-only ones |
| Rule or example retells the session's bug (its values, its component, its screen) | Write the general habit with a neutral example |
| Feature-specific rule (one component, one flow) added to a skill | Put it in that feature's skill or docs |
