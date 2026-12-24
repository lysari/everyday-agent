# Contributing to everyday-agent

Thank you for your interest in contributing to **everyday-agent**! This repository hosts skills, rules, and decision workflows designed for AI-assisted software engineering.

---

## 🚀 How to Contribute

Read [GOAL.md](GOAL.md) first. A change that goes against a goal there is not accepted, even when it makes the plugin faster.

Because the `main` branch is locked and protected, all contributions must go through the Pull Request workflow:

1. **Fork** or create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
2. **Make your changes** following the structure guidelines below.
3. **Audit compliance** with `/everyday-agent:agents review my diff`.
4. **Submit a Pull Request** against `main`.

---

## 📁 Structure Guidelines

The plugin ships **one** skill, `skills/agents/`. Do not add new skill folders; extend it instead:

- **`SKILL.md`**: The router. The only file with `name` and `description` frontmatter, plus the plugin's `metadata.version`. Add a routing rule here when you add a workflow.
- **`workflows/<name>.md`**: One file per workflow (init, review, update, use, workflow, swarm, clone). No frontmatter.
- **`coding/rules.md`**: Core, language-neutral rules. Topic files go in `coding/references/`, technology rules in `coding/frameworks/<name>/rules.md` with a row in the "Framework rules" table.
- **`thinking/rules.md`**: How the agent understands the goal and the people who use the result, for every kind of task. Domain files go in `thinking/domains/<name>.md` with a row in its "Domains" table.
- **`clone/rules.md`**: Methodology for `workflows/clone.md` only; no other workflow loads it. Domain files go in `clone/references/<domain>.md` with a row in the table in `workflows/clone.md`. It has its own `metadata.version`, separate from the plugin version: bump it whenever `workflows/clone.md` or any file under `clone/` changes, and bump the plugin version too so installs get the update.
- **Self-contained**: Link only to files inside `skills/agents/` with relative paths. Never point at another skill, plugin or local checkout.
- **Version**: Keep `metadata.version` in `SKILL.md`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and `plugin.json` in sync. Bump it in every release: Claude Code installs only see an update when the version changes.
- **Local testing**: Add this folder as a marketplace (`/plugin marketplace add <path-to-clone>`) or start with `claude --plugin-dir <path-to-clone>`. Both load the plugin in place, so `/reload-plugins` applies your edits without a version bump.

---

## 🔍 Code & Quality Standards

- Adhere to the core philosophies defined in `skills/agents/coding/rules.md`: minimal, surgical changes that address root causes without code bloat.
- Keep documentation up to date. If adding or updating workflows or rules, ensure [README.md](README.md) reflects the additions.
- Ensure no sensitive credentials, secrets, or temporary logs are committed.
- When committing changes co-authored by AI assistants (such as Claude or Gemini), include standard `Co-authored-by:` trailers in the commit message to maintain contributor attribution.

---

## 📬 Reporting Issues

Found a bug or have a suggestion? Feel free to open an issue on GitHub!

