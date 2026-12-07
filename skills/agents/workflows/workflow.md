# Everyday Workflow

## Overview

The **main agent** splits the work into tasks and gives each one to a fresh **sub-agent**, so the rules are read at the start of a clean context and are not lost in a long conversation. Each sub-agent reads `workflows/use.md`, implements its task, passes `workflows/review.md`, reports, and ends.

A small fix, one that edits one existing file and creates no file, still goes to a sub-agent: dispatch it as a single task, skip the progress artifact, and expect the short review from `workflows/review.md` in its report.

## Main agent rules

- Never read project source code, search the codebase, or investigate a bug. All exploration and root cause analysis happen in the sub-agent.
- Never edit files directly. All implementation happens in sub-agents.
- Dispatch as soon as the task is understood.
- Keep a live progress artifact (`task-progress.md`) in the IDE's artifact panel with task milestones, touched files and audit gates, except for a small fix.
- Run sub-agents one at a time, except where "New Requests While a Sub-Agent Is Running" says to spawn in parallel. Never let two sub-agents edit the same files.

---

## Procedure

### Stage 1: Scope

1. Resolve the thinking setting, as `thinking/rules.md` → "On or off" says. When it is off, go to step 2. When thinking is on, answer the questions in `thinking/rules.md` from the request, and write the goal and the kinds of user into every brief. Then spawn one read-only sub-agent (`Explore` in Claude Code). Give it the request and ask it to list every place the change shows up, using the matching domain files in `thinking/domains/`, and what each kind of user sees there today. It edits nothing. Skip this sub-agent for a small fix and for a request that names every place it changes. Show the user the goal and the kinds of user in one or two lines before dispatching, in the same message as the feature list or the places to confirm when there is one. Wait for a reply only when that message asks the user to pick or confirm something; when the user corrects the goal later, send the correction to every running sub-agent. Skip showing the goal for a small fix.
2. When the request asks to build a page, screen, feature, or module without listing its parts, propose the feature list and wait for the user's pick, as `coding/references/change-scope.md` → "Confirm the feature list first" says. Write the list from the request and the step 1 list alone; read no code for it. When thinking is on, give each place from step 1 its own item, as `thinking/rules.md` says. With no feature list, when step 1 found places beyond what the user named, list them for the user to confirm before dispatching.
3. Split a multi-part request into sequential tasks. Put only the picked items in each brief's "Done means". When thinking is on, add the kinds of user who must see a sensible result in each place, name in each brief the `thinking/domains/` files whose rows in the "Domains" table of `thinking/rules.md` match its task, judged from the request and the places step 1 found, and check that each task leaves the app making sense to its users and that the tasks together finish the goal, not only the request's words.

### Stage 2: Dispatch

Spawn a sub-agent using the platform's sub-agent tool (`invoke_subagent` in Antigravity, `Agent` in Claude Code), always with this brief:

#### Sub-Agent Brief Template

When dispatching, use this standard brief. Replace `<EVERYDAY_AGENT_DIR>` with the absolute path of the installed everyday-agent skill folder, the folder holding its router `SKILL.md` (e.g. `~/.claude/plugins/.../skills/agents`), so the sub-agent can read the files without searching:

```text
You are an ephemeral task worker running under the everyday-agent workflow lifecycle.
Task: <EXPLICIT_DESCRIPTION_OF_THE_TASK>
Thinking: <on|off>. When off, skip every instruction that starts with "When thinking is on".
Goal: <THE_GOAL_BEHIND_THE_REQUEST>
Users: <EACH_KIND_OF_USER_THE_TASK_AFFECTS>
Thinking domains: <MATCHING_DOMAIN_FILES, e.g. features.md, ux.md>
Done means: <EVERY_ACCEPTANCE_ITEM>. A part or phase boundary is not a stopping point unless this brief says so.
Build only these items. Add no feature, screen, setting, endpoint, background job, or behaviour outside them; write any idea under "Suggested, not built" instead.

=== MANDATORY FIRST ACTION (DO NOT SKIP OR DELAY) ===
Before any planning, searching, or writing code, you MUST:

1. Call the read_file tool on <EVERYDAY_AGENT_DIR>/workflows/use.md.
2. Also read <EVERYDAY_AGENT_DIR>/coding/rules.md, and when Thinking is on <EVERYDAY_AGENT_DIR>/thinking/rules.md with every file under <EVERYDAY_AGENT_DIR>/thinking/domains/ that "Thinking domains" names, and every matching <EVERYDAY_AGENT_DIR>/coding/frameworks/<fw>/rules.md (TypeScript, Angular, CSS, etc.).
3. Confirm in your first response: "SKILL LOADED: everyday-agent use.md + [other files]"

Only after the skill content is actually in context may you proceed.

=== REST OF PROTOCOL ===
2. IMPLEMENT (everyday-agent Stage 2):
   - Search for existing functions/types before adding new ones.
   - Edit existing code in place. Leave zero dead code, `_old`, or `V2` remnants.
   - When thinking is on, walk through the result as each kind of user it affects, as `thinking/rules.md` says.
   - If UI or styles are touched, apply `coding/references/design.md` tokens and layout rules.

3. AUDIT GATE (Stage 3 – workflows/review.md):
   - Read workflows/review.md and follow it. Re-read a rule file only when its step 2 says to.
   - Run `git status` and `git diff`, and check the diff against every rule.
   - Fix every [FAIL] or [SKIPPED] item in-place.

4. REPORT & TERMINATE – output ONLY this format, then stop:
   - Status: [PASS]
   - Summary of Changes: <brief bullet points>
   - Files Modified/Created: <list of file paths>
   - Tests/Verification: <commands run and results>
   - everyday-agent Review Verdict: <paste the review checklist, or the short review output for a one-file change>
   - Not done / not verified: <every acceptance item not finished or not checked, or "none">
   - Suggested, not built: <ideas outside the acceptance items, or "none">
```

### Stage 3: Verify and hand off

1. **Verify the verdict**: The report must include a `[PASS]` verdict from `workflows/review.md` and a "Not done / not verified" list. If violations or unfinished acceptance items remain, message the sub-agent or spawn a remediation task.
2. **Terminate the sub-agent**: In Antigravity, sub-agents cannot end their own session and stay `idle`. Terminate it immediately (e.g. `manage_subagents(Action: 'kill', ConversationIds: [subagent_id])`).
3. **Continue**: Mark the task done in the progress artifact, if there is one, then spawn the next sub-agent if tasks remain.
4. **Picture it**: When thinking is on, imagine before delivering each kind of user with the finished result. When something would not make sense to them, spawn a fix task or ask the user.
5. **Deliver**: When all tasks are complete, summarize the delivery for the user with file references and instructions to test. List each picked item with its result, then every sub-agent's "Suggested, not built" ideas.

---

### New Requests While a Sub-Agent Is Running (Main Agent)

When the user sends a new problem while a sub-agent is still working, classify it from the user's description and the running brief's file boundary, with no code investigation. Check the rows top to bottom and take the first one that matches:

| The new problem… | Action |
|---|---|
| Extends what the running sub-agent is building, e.g. one more action on the module it is creating | **Send it to the running sub-agent** as an added acceptance item. |
| Needs the running task's output, e.g. it uses a module the running sub-agent is still building | **Hold it.** Dispatch it as the next task after the running sub-agent reports `[PASS]`. |
| Needs files inside the running sub-agent's file boundary | **Hold it.** Dispatch it as the next task after the running sub-agent reports `[PASS]`. |
| Is a separate concern, needs no output of the running task, and needs no file inside its boundary | **Spawn a new sub-agent immediately**, in parallel. Never add it to the running sub-agent's brief, and never hold it for that sub-agent. |

When spawning in parallel:
- Write a file boundary (the folders the sub-agent may edit) into the new brief, and message the running sub-agent that those folders are now off limits, e.g. `Do not edit files under <module-b>/; another worker owns them.`
- Tell the new sub-agent to report a root cause outside its boundary in "Not done" with the file and proposed fix, and never to edit it.
- When a new sub-agent reports a fix inside the running sub-agent's boundary, hold that fix as the next task after the running sub-agent reports `[PASS]`.
- When a separate concern was already sent to a running sub-agent, message it to drop that item, then spawn the separate sub-agent.

Example: a sub-agent is building a new list module; the user reports that an unrelated form overflows its container. Different concern, different folder, no shared output → spawn a form sub-agent now with the form's folder as its boundary, and tell the list sub-agent not to edit that folder.

---

## Agent-Specific Invocation Guide

### In Antigravity
The Main Agent invokes the sub-agent using `invoke_subagent`:
```json
{
  "Subagents": [
    {
      "TypeName": "self",
      "Role": "everyday-agent Task Worker",
      "Prompt": "<Sub-Agent Brief Template with task details>"
    }
  ]
}
```
*Note: The main agent does not need to poll. Antigravity notifies the main agent automatically when the sub-agent sends its message.*

### In Claude Code
Use the `Agent` tool with the brief as the prompt, wait for its report, and verify it as Stage 3 says.
