<h1 align="center">everyday-agent</h1>

<p align="center">
  <b>Maintainable coding rules for real, long-lived projects</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Antigravity-plugin-4285F4?logo=google&logoColor=white" alt="Google Antigravity">
  <img src="https://img.shields.io/badge/Cursor-skills-000000?logo=cursor&logoColor=white" alt="Cursor">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License"></a>
</p>

<p align="center">
  <a href="assets/demo.mp4"><img src="assets/demo.gif" width="820" alt="everyday-agent demo film: prompts become a colourful icon set, a screenshot rebuilt in code and checked cell by cell, a settings page made only from the picked features, a login change edited in place and reviewed until every rule passes, and a saved rule that corrects a later export"></a>
</p>

---

**everyday-agent** is a single, install-and-forget plugin for **Claude Code**, **Google Antigravity**, and **Cursor**, built for the projects you work on every day: the ones that ship, grow, and get maintained for years.

It makes your agent write code that the rest of your team can read, review, and edit by hand, including teammates who never touch an AI tool. Works in any language, on any stack.

## Why

On a real project, agent-written code usually goes wrong in one of two ways:

- **Sloppy shortcuts.** Duplicate `_v2` functions, commented-out old code, type checks switched off, colours picked by eye.
- **Over-engineering.** Wrappers, factories, and layers nobody asked for, so a person can no longer follow the code.

Either way, the next person to open the file pays for it, and on a long-lived project that's usually a human. everyday-agent aims for the middle: **code that reads as if a careful developer wrote it by hand.** Anyone should be able to open a file, understand it in a few seconds, and change it without fear, whether or not they use an agent.

## How it fits into your day

You don't change how you work. Open your agent and ask for what you need; everyday-agent is already active:

- **First time in a repo**, it learns your folders, naming, helpers, and tools once and saves them to `.agents/project-rules.md`.
- **Small fixes** go to one fresh sub-agent too, so your main chat never edits code and its rules stay intact. The sub-agent follows those conventions and quickly checks its diff.
- **Bigger features** are split into tasks, each run in a fresh context so rules aren't forgotten as the chat grows.
- **Before saying "done"**, it reviews its own `git diff` against the rules.
- **When it finishes**, a short "Know your code" section explains how the new code flows, what it uses, why it was written that way, and where to look if it breaks.
- **When you correct it**, the correction becomes a permanent rule, so you don't repeat it tomorrow.

## Quick start

### 1. Install

**Easiest way:** paste this into **Claude Code**, **Antigravity**, or **Cursor**:

```text
Install the everyday-agent plugin from https://github.com/lysari/everyday-agent for me, following the Install section of its README.
```

Or install directly:

- **Claude Code:**
  ```text
  /plugin marketplace add lysari/everyday-agent
  /plugin install everyday-agent@everyday-agent
  ```
- **Google Antigravity:**
  ```bash
  git clone https://github.com/lysari/everyday-agent.git ~/everyday-agent
  mkdir -p ~/.gemini/config/plugins
  ln -sfn ~/everyday-agent ~/.gemini/config/plugins/everyday-agent
  ```
- **Cursor / Skills CLI:**
  ```bash
  npx skills add lysari/everyday-agent
  ```

Requires `git`, and for Antigravity a shell with `ln -s` (macOS, Linux, or WSL).

<details>
<summary>Full step-by-step install prompt (detects your agents, also updates)</summary>

Use this if the short prompt doesn't pick the right agent, or to update an existing install:

```text
Install or update the everyday-agent plugin from https://github.com/lysari/everyday-agent for me.

1. Check which agents I have installed:
   Claude Code (~/.claude), Google Antigravity (~/.gemini), Cursor (~/.cursor).
2. Ask me which detected agents to install into (recommend the one running this prompt),
   and wait for my answer.
3. Install as a single unit:
   - Claude Code: run `/plugin marketplace add lysari/everyday-agent` and
     `/plugin install everyday-agent@everyday-agent`.
   - Google Antigravity: clone (or `git pull`) https://github.com/lysari/everyday-agent
     into ~/everyday-agent, then link it as one plugin:
     `mkdir -p ~/.gemini/config/plugins && ln -sfn ~/everyday-agent ~/.gemini/config/plugins/everyday-agent`.
   - Cursor: clone (or `git pull`) ~/everyday-agent and symlink each folder in
     ~/everyday-agent/skills/ into ~/.cursor/skills/ (never ~/.cursor/skills-cursor/).
4. Confirm what was installed and ask whether to profile the current project now with `/everyday-agent:agents init`.
```

</details>

<details>
<summary>Update</summary>

Installed plugins do not update on their own. To get the latest version:

- **Claude Code:**
  ```bash
  claude plugin update everyday-agent@everyday-agent
  ```
  Then run `/reload-plugins` in any open session, or start a new one. To update automatically, open `/plugin` → **Marketplaces** → **everyday-agent** and turn on auto-update.
- **Google Antigravity:** `git -C ~/everyday-agent pull`. The symlink picks up the change on the next session.
- **Cursor / Skills CLI:** run `npx skills add lysari/everyday-agent` again. If you linked a clone instead, `git -C ~/everyday-agent pull`.

</details>

<details>
<summary>Uninstall</summary>

- **Claude Code:** `/plugin uninstall everyday-agent@everyday-agent` and `/plugin marketplace remove everyday-agent`
- **Google Antigravity:** toggle off or uninstall **everyday-agent** in Customizations, or `rm ~/.gemini/config/plugins/everyday-agent`
- **Cursor:** remove the linked skill folders from `~/.cursor/skills/`

</details>

### 2. Just start coding

everyday-agent activates automatically in every session. To steer it explicitly, use one command:

```text
/everyday-agent:agents add a user authentication modal
```

It picks the right workflow for the request. To force one, name it: `/everyday-agent:agents init`, `/everyday-agent:agents review my diff`, `/everyday-agent:agents from now on <rule>`, or `/everyday-agent:agents in this chat <task>`.

## Recommended usage

Ask in plain words. Copy a prompt and try it.

### Draw colourful icons

<p align="center">
  <img src="assets/usage/icons.svg" width="600" alt="Example icon set in one filled, multi-colour style. Top row: folder, invoice, user and an invoice with an approved badge. Bottom row: shared folder, new user, rejected invoice and calendar.">
</p>

```text
Draw colourful icons for folder, invoice and user, plus an "approved" badge
```

You get filled, multi-colour SVG icons in one style, with a state such as "approved" shown as a small corner badge. The artwork above is an example drawn to the plugin's icon rules: the top row answers this prompt, and the bottom row extends the same set.

### Clone a UI

<p align="center">
  <img src="assets/usage/clone.svg" width="600" alt="Illustration of a clone in three steps: a source screenshot, the rebuilt screen, and the rebuild verified against the screenshot on a grid.">
</p>

Attach a screenshot and ask:

```text
Clone this screenshot
```

You get a copy in `tests/<target>/`, with a match score against your screenshot and proof files. For motion, attach a recording and ask:

```text
Clone the hover effect in this video
```

You get a working demo of the effect, checked against your video.

### Everyday work

<img src="assets/usage/screen.svg" width="24" height="24" align="absmiddle" alt="Browser window icon">&nbsp;&nbsp;**A new screen:** you get a numbered feature list first, and only the items you pick get built.

```text
Build a settings page
```

<img src="assets/usage/component.svg" width="24" height="24" align="absmiddle" alt="Puzzle piece icon">&nbsp;&nbsp;**A new component:** your existing components and colour tokens are reused.

```text
Add a profile card that supports dark mode
```

<img src="assets/usage/bug.svg" width="24" height="24" align="absmiddle" alt="Beetle icon">&nbsp;&nbsp;**A bug fix:** a small fix at the cause, with no `_v2` copy.

```text
The invoice total rounds wrong, fix it
```

<img src="assets/usage/chat.svg" width="24" height="24" align="absmiddle" alt="Chat bubbles icon">&nbsp;&nbsp;**A quick change here:** done in your current chat, without a sub-agent.

```text
In this chat, rename getData to fetchInvoices
```

<img src="assets/usage/modules.svg" width="24" height="24" align="absmiddle" alt="Stacked blocks icon">&nbsp;&nbsp;**Parallel modules:** sub-agents work in separate Git worktrees (experimental).

```text
Use swarm to build the reports and notifications modules
```

<img src="assets/usage/review.svg" width="24" height="24" align="absmiddle" alt="Clipboard checklist icon">&nbsp;&nbsp;**A check before commit:** a rule-by-rule report from the real `git diff`.

```text
Review my diff
```

<img src="assets/usage/rule.svg" width="24" height="24" align="absmiddle" alt="Rule book icon">&nbsp;&nbsp;**No repeat corrections:** a saved rule that later reviews check.

```text
From now on, always use named exports
```

**Tips**

- **Icons:** if your project already has an icon set, new icons match its style instead. Toolbar actions such as edit and refresh get thin one-colour line icons by default.
- **Cloning:** say "clone". A reference image on its own is treated as a normal UI task. A clone can start from an image, a video or a link (a live page needs a browser tool), and goes into your app only if you ask.
- **Switches:** add "design off", "thinking off", "know your code off", "no comments" or "full comments" to any request.

## How it works

Rules are organized into layers, each extending the one above it:

| Layer | Scope | Location |
| --- | --- | --- |
| **Thinking** | Every task, unless turned off | [`thinking/`](skills/agents/thinking) — goal, people, reach, picture it, doubt; domain files for features and UX. Turn it off with `"thinking": false` in [`config.json`](skills/agents/config.json), or say "thinking off" in a request |
| **Core rules** | Every project, any language | [`coding/`](skills/agents/coding) — scope, naming, structure, cleanup, security, database. Set how much to comment with `"comments"` (`none`, `natural`, `documented`, `full`; default `none`) in [`config.json`](skills/agents/config.json), or say "no comments" / "full comments" in a request |
| **Design rules** | UI and style work, unless turned off | [`design/`](skills/agents/design) — layout, colour, type, cards, navigation, icons, motion, accessibility. Turn it off with `"design": false` in [`config.json`](skills/agents/config.json), or say "design off" in a request |
| **Framework packs** | Loaded only when detected | [`coding/frameworks/`](skills/agents/coding/frameworks) — Angular, React, Next.js, Vue/Nuxt, CSS/SCSS/Less, Node.js, NestJS, Go, Python, Laravel, TypeScript, Bun, Firebase |
| **Project rules** | Your repository | `.agents/project-rules.md` and `.agents/config.json` — generated by the init workflow, override defaults. Edit `.agents/config.json` to set `thinking`, `design`, `knowYourCode` (the code explanation at the end of each report; default `true`), `comments`, `maxConcurrentWorkers` (the maximum number of workers at once, or `"auto"` to start one per ready module; default `"auto"`) or `preferredMcp` (the MCP servers to use first, in order, e.g. `["playwright", "figma"]`; default `[]`, the agent chooses) for one project |

## Workflows

The plugin ships one skill, [`agents`](skills/agents/SKILL.md), which routes each request to one of these workflows:

| Workflow | Purpose | Film |
| --- | --- | --- |
| [`workflow.md`](skills/agents/workflows/workflow.md) | **Default** — splits a goal into tasks and executes each in a fresh sub-agent with built-in review | [Watch&nbsp;workflow](#workflow-default) |
| [`swarm.md`](skills/agents/workflows/swarm.md) | **Experimental, only when you ask for it** (e.g. "use swarm") — runs parallel sub-agents in separate Git worktrees with an integration check | [Watch&nbsp;swarm](#swarm-experimental-only-when-you-ask) |
| [`clone.md`](skills/agents/workflows/clone.md) | **Only when you ask to clone** (e.g. "clone this page") — rebuilds a UI, page or visual effect from an image, video or link in `tests/<target>/`, and scores the match against the source | [Watch&nbsp;clone](#clone-only-when-you-ask) |
| [`use.md`](skills/agents/workflows/use.md) | Runs a single task in the current chat: prepare, implement, and review | [Watch&nbsp;use](#use) |
| [`init.md`](skills/agents/workflows/init.md) | Profiles a repository and creates `.agents/project-rules.md` and `AGENTS.md` | [Watch&nbsp;init](#init) |
| [`review.md`](skills/agents/workflows/review.md) | Checks the `git diff` against the full rule files, item by item | [Watch&nbsp;review](#review) |
| [`update.md`](skills/agents/workflows/update.md) | Turns a correction from your session into a permanent rule | [Watch&nbsp;update](#update) |

### workflow (default)

The main chat plans, and a new sub-agent with the rules fresh in mind builds each task.

```text
Add billing: schema, API, webhook and tests
```

<p align="center">
  <a href="assets/workflows/workflow.mp4"><img src="assets/workflows/workflow.gif" width="680" alt="workflow film: the main chat splits a billing request into four tasks, a fresh agent reads the rules, builds and reviews each one, and only the reports come back to the main chat"></a>
</p>

### swarm (experimental, only when you ask)

Shared types are agreed first, then every module is built at the same time.

```text
Use swarm to build accounts, reports and alerts
```

<p align="center">
  <a href="assets/workflows/swarm.mp4"><img src="assets/workflows/swarm.gif" width="680" alt="swarm film: three agents build accounts, reports and alerts side by side in their own Git worktrees, each is merged as it passes, and the build and tests run on the result"></a>
</p>

### clone (only when you ask)

The source is measured before any code is written, then laid over the copy to find what is off.

```text
Clone this screenshot
```

<p align="center">
  <a href="assets/workflows/clone.mp4"><img src="assets/workflows/clone.gif" width="680" alt="clone film: a train ticket screenshot is measured, rebuilt in code and checked cell by cell, a button that sits too low is found and fixed, and the copy is saved with its proof"></a>
</p>

### use

No sub-agent, but the same rules and the same review.

```text
In this chat, rename getData to fetchInvoices
```

<p align="center">
  <a href="assets/workflows/use.mp4"><img src="assets/workflows/use.gif" width="680" alt="use film: in one chat window the agent reads three rule files, renames getData to fetchInvoices in three files, then checks that no old name is left and passes the review"></a>
</p>

### init

It reads your real files, and asks before it writes anything down.

```text
Profile this repo
```

<p align="center">
  <a href="assets/workflows/init.mp4"><img src="assets/workflows/init.gif" width="680" alt="init film: the agent reads the stack, file names, features, API calls and tests of a project, asks whether to keep the structure, and writes the answers into the project rules"></a>
</p>

### review

Every rule gets its own result, and "done" waits until none has failed.

```text
Review my diff
```

<p align="center">
  <a href="assets/workflows/review.mp4"><img src="assets/workflows/review.gif" width="680" alt="review film: a diff is checked one rule at a time, a type error hidden by a ts-ignore comment fails on its exact line, the cause is fixed, and the same rule then passes"></a>
</p>

### update

The new rule is filed with its neighbours, then tested by two agents: one with it, one without.

```text
From now on, always use named exports
```

<p align="center">
  <a href="assets/workflows/update.mp4"><img src="assets/workflows/update.gif" width="680" alt="update film: a spoken correction is reworded as a rule, compared with the existing ones and saved with the TypeScript rules, and in a dry run only the agent with the rule uses a named export"></a>
</p>

## Example

Asked to add a role check to an existing login handler:

<table>
<tr>
<th width="50%">Without everyday-agent</th>
<th width="50%">With everyday-agent</th>
</tr>
<tr>
<td valign="top">

```python
# Old version, kept just in case
# def handle_login(request): ...

def handle_login_v2(request):
    user = auth_service.login(request.data)
    if user and user.role:  # type: ignore
        user.has_access = check_role(user.role)
    return user
```

</td>
<td valign="top">

```python
def handle_login(request: LoginRequest) -> AuthenticatedUser:
    user = auth_service.login(request.data)

    return replace(
        user,
        has_access=user.role in ALLOWED_ROLES,
    )
```

</td>
</tr>
<tr>
<td valign="top">Creates a duplicate handler, leaves dead code, and silences type checking.</td>
<td valign="top">Edits the existing handler in place using the project's types and constants.</td>
</tr>
</table>

See [SHOWCASE.md](SHOWCASE.md) for more examples (UI tokens, long sessions, review reports, and learned rules).

## Contributing

New rules, framework packs, and fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 SARI
