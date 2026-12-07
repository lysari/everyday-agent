# Thinking

A request is a short description of a goal. Reason about the goal the way a careful senior person who knows the users would, not only about the request's words. A change is done when the result makes sense to the people who use it, not when the requested work exists.

## On or off

Resolve the setting once per request, in this order:

1. **User request**: the current request turns it on or off, e.g. "skip thinking", "thinking off".
2. **Config file**: the `enabled` field in `thinking-config.json`, in the same folder as this file:
   ```json
   {
     "enabled": true
   }
   ```
3. **Default**: on, when `thinking-config.json` is missing, unreadable, or has no `enabled` field.

The value must be `true` or `false`; when it is anything else, use the default and tell the user. When it is off, skip every instruction that starts with "When thinking is on", and write `off` in a brief's "Thinking", "Goal", "Users", and "Thinking domains" lines.

## Questions

Before planning or building, answer these in a few lines:
1. **Goal**: what problem does the user want solved, and why?
2. **People**: who uses the result, what is their job, and what do they need from it?
3. **Reach**: where else does the change show up, beyond the one place the request names? What there would now be wrong, confusing, or against the goal? The domain files below list where to look.
4. **Picture it**: imagine each kind of user using the finished result. Does everything they see and do fit their job? What would they find odd, missing, or pointless?
5. **Doubt**: which part could mean two things? Ask instead of guessing, e.g. does a team lead see their team's work or everyone's?

## Then

- A place that still goes against the goal is unfinished work in this change, not an extra.
- Fix a wrong result where it comes from, never by covering it in the one place the user looks.
- When the places reach beyond what the user named, list them for the user to confirm before building, in the feature list when there is one.

## Domains

Read every file whose row matches the task. A task usually matches more than one row.

| Task | Read |
|------|------|
| Builds or changes app behaviour, data, states, settings, or who can see what | `domains/features.md` |
| Builds or changes a screen, control, menu, label, or message a user sees | `domains/ux.md` |

A domain gets a file and a row only when a rule for it has come up in real work; never add one ahead of time.

## Changing these rules

Before adding or changing a rule here, read and follow `workflows/update.md`.
