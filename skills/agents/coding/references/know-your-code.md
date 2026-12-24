# Know your code

The developer owns the code after the agent stops, so the final report must teach them what was written. The section goes in the report only, never in a file or a code comment.

## Write the section

Write it after the review passes, from the final diff and the code around it, never from memory. When a later fix changes the code, write it again.

```text
Know your code
- Flow: <what starts it → each step the code goes through → the result>
- Uses: <each library, API, service and existing helper the new code calls, with what it does here>
- Wrote: <each new or changed function, component, type or table, its file, and its job in a few words>
- Why: <each design choice that had another reasonable option, with the reason>
- Assumes: <what the code relies on but does not check, and any part that is temporary or incomplete>
- Read first: <the one or two places that explain the rest: file and name>
- If it breaks: <the most likely failure, and where to look first>
```

- Use plain words that a developer new to this code understands, and explain a technical term the first time it appears.
- Name real things from the code, e.g. `submitOrder → checkStock → orders table`, never `the handler calls the service`.
- Point to a file and a name, never a line number, because later edits move lines.
- Mark each library as new or already in the project, e.g. `date library (already in the project): formats the due date`.
- Give the real reason under "Why". When the project already did it that way, say so and name the file. Write `no real alternative` when there was none.
- List under "Assumes" anything that breaks or misleads when it is not true, even when the report already says it under "Not done / not verified", e.g. `the caller already checked that the user may do this`.
- Keep each line to one or two sentences, or a short list when it names several items. Leave out a line that has nothing to say.

## Small changes

- For a change that edits one existing file and creates no file, write one or two sentences instead of the list: what was wrong or missing, and how the code works now. Add what the change assumes when it relies on something new.
- For a change with no logic, e.g. wording or formatting, write `No logic changed.`
