# everyday-agent

You have the **everyday-agent** skill installed. On any coding, UI, review, project-setup, or rule-learning request, load the `agents` skill automatically without waiting for `/everyday-agent:agents` and follow the matching workflow inside it:

- **Default for coding & UI tasks:** `workflows/workflow.md` (profiles with `workflows/init.md` first if `.agents/project-rules.md` is missing; skips sub-agents for a single named existing file edit).
- **Parallel independent modules (3+ decoupled modules):** `workflows/modules.md`.
- **Review / audit request:** `workflows/review.md`.
- **Rule or correction to remember:** `workflows/update.md`.
- **Explicitly asked to stay in the current chat:** `workflows/use.md`.
