# Everyday Workflow

The **main agent** splits the work into tasks and gives each one to a fresh **sub-agent**, so the rules are read at the start of a clean context and are not lost in a long conversation. Each sub-agent reads `workflows/use.md`, implements its task, passes `workflows/review.md`, reports, and ends.

A small fix (edits one existing file and creates no file) still goes to a sub-agent: dispatch it as a single task, skip the progress artifact, and expect the short review from `workflows/review.md`.

## Main agent rules

- Never read project source code or an example the user supplies, search the codebase, or investigate a bug, even to write a better brief. Put the example's path in the brief, and tell the sub-agent to open the file itself. When an image was only pasted and has no file path, ask the user to save it and send the path. Never describe the image in the brief instead. All exploration and root cause analysis happen in the sub-agent.
- Never edit files directly. All implementation happens in sub-agents.
- Dispatch as soon as the task is understood.
- Keep a live progress artifact (`task-progress.md`) in the IDE's artifact panel with task milestones, touched files, and audit gates, except for a small fix.
- Run sub-agents one at a time, except where "New Requests While a Sub-Agent Is Running" says to spawn in parallel. Never let two sub-agents edit the same files.

---

## Procedure

### Stage 1: Scope

1. Resolve the thinking setting (`thinking/rules.md` → "On or off"), and the design, know-your-code and preferred MCP settings (`SKILL.md` → "Rules"). When thinking is off, go to step 2. When thinking is on, answer the questions in `thinking/rules.md` from the request and write the goal and kinds of user into every brief. Then spawn one read-only sub-agent (`Explore` in Claude Code) to list every place the change shows up (using matching `thinking/domains/*.md`) and what each kind of user sees there today; skip this sub-agent for a small fix or a request that names every place it changes. Show the user the goal and kinds of user in one or two lines before dispatching (in the same message as the feature list or places to confirm when there is one; skip for a small fix). Wait for a reply only when that message asks the user to pick or confirm something; if the user corrects the goal later, send the correction to every running sub-agent.
2. When the request asks to build a page, screen, feature, or module without listing its parts, propose the feature list and wait for the user's pick (`coding/references/change-scope.md` → "Confirm the feature list first"). Write the list from the request and step 1 alone; read no code. A redesign of a screen shown in a picture needs no list, because the picture already names its parts. When thinking is on, give each place from step 1 its own item; with no feature list, if step 1 found places beyond what the user named, list them to confirm before dispatching.
3. Split a multi-part request into sequential tasks. Put only the picked items in each brief's "Done means". When thinking is on, add the kinds of user who must see a sensible result in each place, name the matching `thinking/domains/` files in each brief, and check that each task leaves the app making sense to its users and the tasks together finish the goal.

### Stage 2: Dispatch

Spawn a sub-agent (`invoke_subagent` with `TypeName: "self"` in Antigravity, `Agent` in Claude Code) with this brief, replacing `<EVERYDAY_AGENT_DIR>` with the absolute path of the installed `skills/agents` folder:

```text
You are an ephemeral task worker running under everyday-agent.
Task: <EXPLICIT_DESCRIPTION_OF_THE_TASK>
Thinking: <on|off>. When off, skip every instruction starting with "When thinking is on".
Design: <on|off>. When off, read no file under design/ and skip every instruction starting with "When design is on".
Comments: <none|natural|documented|full>. Comment at this level, as coding/references/code-structure.md → "Comment level" says.
Preferred MCP: <server names in order, or none>. When a step needs an MCP tool, use the first one listed that is connected and can do the step. When none can, choose a tool yourself and name it in the report. Never install or connect a server.
Know your code: <on|off>. When on, read <EVERYDAY_AGENT_DIR>/coding/references/know-your-code.md before you report. When off, leave the "Know your code" item out of the report and skip every instruction starting with "When know-your-code is on".
Goal: <THE_GOAL_BEHIND_THE_REQUEST>
Users: <EACH_KIND_OF_USER_THE_TASK_AFFECTS>
Thinking domains: <MATCHING_DOMAIN_FILES, e.g. features.md, ux.md>
Done means: <EVERY_ACCEPTANCE_ITEM>. A part or phase boundary is not a stopping point unless this brief says so.
Build only these items; put any other ideas under "Suggested, not built".

=== MANDATORY FIRST ACTION ===
Before planning, searching, or writing code, call read_file on:
1. <EVERYDAY_AGENT_DIR>/workflows/use.md
2. <EVERYDAY_AGENT_DIR>/coding/rules.md, matching <EVERYDAY_AGENT_DIR>/coding/frameworks/<fw>/rules.md files, when Design is on and UI or styles are touched, <EVERYDAY_AGENT_DIR>/design/rules.md, and when Thinking is on, <EVERYDAY_AGENT_DIR>/thinking/rules.md plus the named thinking/domains/ files.
Confirm in your first response: "SKILL LOADED: everyday-agent use.md + [other files]"

=== EXECUTION & REPORT ===
Follow workflows/use.md through Stage 3 (workflows/review.md), fixing every [FAIL] or [SKIPPED] item in place. Then output ONLY this format and stop:
- Status: [PASS]
- Summary of Changes: <brief bullets>
- Files Modified/Created: <file paths>
- Tests/Verification: <commands run and results>
- everyday-agent Review Verdict: <review checklist, or short review for a one-file change>
- Not done / not verified: <unfinished or unchecked acceptance items, or "none">
- Choices to confirm: <each place you kept the project's existing way over a rule, or picked between two rules, that `.agents/project-rules.md` → "Decisions" does not settle, or "none">
- Suggested, not built: <ideas outside acceptance items, or "none">
- Know your code: <the section, written as coding/references/know-your-code.md says>
```

### Stage 3: Verify and hand off

1. **Verify the verdict**: Confirm the report includes `[PASS]` from `workflows/review.md` and a "Not done / not verified" list. If violations or unfinished items remain, message the sub-agent or spawn a remediation task.
   - When know-your-code is on, confirm the report has its "Know your code" section, and ask the sub-agent for it when it is missing.
   - Ask the user about every "Choices to confirm" item before dispatching the next task or reporting done, with the rule's way and the project's way as options, e.g. `a type shared by two files is left in its module: move it to the shared types folder, or keep it there?`. Record each answer under "Decisions" in `.agents/project-rules.md` in the format `workflows/init.md` gives for that section, and spawn a remediation task for each answer that picks the rule's way.
2. **Terminate the sub-agent**: In Antigravity, kill the idle sub-agent immediately (`manage_subagents(Action: 'kill', ConversationIds: [subagent_id])`).
3. **Continue**: Update `task-progress.md` if present, then dispatch the next task if any remain.
4. **Picture it**: When thinking is on, imagine each kind of user with the finished result; if anything would not make sense to them, spawn a fix task or ask the user.
5. **Deliver**: Summarize the delivery with file references and test instructions. List each picked item with its result, then every sub-agent's "Suggested, not built" ideas. When know-your-code is on, end with each task's "Know your code" section, copied in full from the latest report on that code. Never shorten it, and never write it yourself, because you have not read the code.

---

### New Requests While a Sub-Agent Is Running (Main Agent)

Classify from the user's description and the running brief's file boundary, with no code investigation. Take the first matching row:

| The new problem… | Action |
|---|---|
| Extends what the running sub-agent is building | **Send it to the running sub-agent** as an added acceptance item. |
| Needs the running task's output or files inside its file boundary | **Hold it.** Dispatch as the next task after the running sub-agent reports `[PASS]`. |
| Is a separate concern, needs no output of the running task, and touches no file in its boundary | **Spawn a new sub-agent immediately** in parallel. |

When spawning in parallel:
- Write a file boundary (folders the sub-agent may edit) into the new brief, and message the running sub-agent that those folders are off limits, e.g. `Do not edit files under <module-b>/; another worker owns them.`
- Tell the new sub-agent to report any root cause outside its boundary in "Not done" with the file and proposed fix, without editing it.
- Hold any fix that falls inside the running sub-agent's boundary until it reports `[PASS]`.
- If a separate concern was already sent to a running sub-agent, message it to drop that item, then spawn the separate sub-agent.
