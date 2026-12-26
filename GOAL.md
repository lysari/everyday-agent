# Main goal

**everyday-agent makes an agent write code that reads as if a careful developer wrote it by hand, so anyone on the team can read, review and change it for years, with or without an AI tool.**

Following the rules every time matters more than finishing fast. Speed and token use are worth improving only when every goal below still holds.

## What each part is for

| Part | Its goal | Never change it to |
|---|---|---|
| Main chat | Plans, dispatches and reports, so its context stays clean and its rules stay intact | Read, search or edit project code, however small the change |
| Fresh sub-agent per task | Reads the rules at the start of a clean context, so they are not forgotten as a chat grows | Move a small fix into the main chat, or put separate tasks in one sub-agent |
| `workflows/use.md` in the current chat | Lets the user choose to work without a sub-agent | Run in the main chat unless the user asks for it |
| `workflows/review.md` | Checks the real diff against the full rule files before "done" | Review from memory, skip a rule, or report done with a failure left |
| `coding/` | The smallest change that fixes the cause, with no shortcuts and no over-engineering | Allow patches on top of a bug, or layers nobody asked for |
| `design/` | UI that follows Apple's Human Interface Guidelines and looks like a careful designer and developer built it | Go against Apple's guidelines, decorate instead of showing the content, or pick values by eye |
| `thinking/` | A result that makes sense to the people who use it, not only to the words of the request. Its UX is convenient and shows the data they need, based on the project's context | Build without knowing the goal and the users, add steps to a frequent task, or show data only because it exists |
| Feature list and "Choices to confirm" | The user decides what is built and which way wins | Guess, or build extras |
| `workflows/init.md` | Learns the project's own way once and follows it | Force these rules on a project without asking |
| `workflows/update.md` | Turns a correction into a permanent rule, so the user never repeats it | Save one-off fixes or project-only names as rules |
| "Know your code" | The developer owns the code after the agent stops, so the report teaches it | Shorten it, or have an agent that did not read the code write it |
| Swarm and clone | Extra tools for special requests | Start without the user asking |

The rules work for any project, language and stack. Technology rules stay in their own folder.

## Before suggesting or making a change

1. Name the part it touches and that part's goal from the table.
2. Check it against the "Never change it to" column. If it matches, do not suggest it. Look for another way that keeps the goal.
3. Read `git log` for the lines it changes. Do not undo a deliberate decision.
4. For a UI rule, read Apple's page on the topic first and name it in the suggestion. When Apple says nothing about it, say so and let the user decide.
5. When you suggest it, say which goal it serves, what it improves, and what it costs.
6. If the request itself goes against a goal, name the goal and ask the user before editing.

Only the project owner changes this file. Never edit it to make another change fit.
