# Everyday Use

Execute a coding or UI task end-to-end in three stages: **Preparation → Implementation → Review Gate (`workflows/review.md`)**. Never work from a summary of the rule files; read the full text of every applicable file before acting.

## Stage 1: Preparation

Before modifying or writing any file:

1. **Feature list & thinking**:
   - If the request asks to build a page, screen, feature, or module without listing its parts and no picked list came with it, propose the numbered list and wait for the user's pick (`coding/references/change-scope.md` → "Confirm the feature list first").
   - When thinking is on, answer the goal, people, reach, picture-it, and doubt questions before building, and show the user the goal and kinds of user in one or two lines (`thinking/rules.md` + matching `thinking/domains/*.md`).
2. **Load rule files**:
   - Read `coding/rules.md` and follow its Framework rules, Project rules (`.agents/project-rules.md` — if missing, stop and run `workflows/init.md` first), Existing code vs. newly scaffolded project check, and Precedence (`AGENTS.md` / `CLAUDE.md` > `.agents/project-rules.md` > skill rules).
   - Read every matching `coding/frameworks/<fw>/rules.md` row and every `coding/references/*.md` file whose topic the change touches.
   - When design is on and UI or styles are touched, read `design/rules.md` (and `design/references/reference-images.md`, `color.md`, `shadows.md`, `cards.md`, `navigation.md`, `forms.md`, `typography.md`, `platforms.md`, `materials.md`, `components.md`, `icons.md`, or `motion.md` when those topics apply).
3. **Record ignored files**: Before editing, save the output of `git status --short --ignored` to the session scratchpad for the review's ignored-files check.

## Stage 2: Implementation

Implement the change strictly following the loaded rule files from Stage 1. Build only the picked items and list any other ideas under "Suggested, not built".

## Stage 3: Review Gate (`workflows/review.md`)

Do **not** present the task as done or ask the user to test until `workflows/review.md` has run and its verdict is `[PASS]`.

- Read `workflows/review.md` and follow its procedure (a change that edits one existing file and creates no file gets its short review).
- Fix every `[ ] FAIL` and `[!] SKIPPED` item in place and re-verify until the verdict is `[PASS]`.
- List each place you kept the project's existing way over a rule, or picked between two rules, that `.agents/project-rules.md` → "Decisions" does not settle. Running as a sub-agent, put the list under "Choices to confirm" in your report. Otherwise, before reporting done, ask the user about each one with the rule's way and the project's way as options, record each answer under "Decisions" in the format `workflows/init.md` gives for that section, apply the rule's way where the user picks it, and re-run the review.
- When know-your-code is on, read `coding/references/know-your-code.md` once the verdict is `[PASS]`, and end the final report with the "Know your code" section it describes.
