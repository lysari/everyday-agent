# everyday-agent

You have the **everyday-agent** skill installed. On any coding, UI, review, project-setup, or rule-learning request, load the `agents` skill automatically without waiting for `/everyday-agent:agents` and follow the matching workflow inside it:

- **Edit to one named existing file, no new file:** `workflows/use.md`.
- **Default for other coding & UI tasks:** `workflows/workflow.md` (profiles with `workflows/init.md` first if `.agents/project-rules.md` is missing).
- **Parallel independent modules (3+ decoupled modules):** `workflows/modules.md`.
- **Review / audit request:** `workflows/review.md`.
- **Rule or correction to remember:** `workflows/update.md`.
- **Explicitly asked to stay in the current chat:** `workflows/use.md`.
