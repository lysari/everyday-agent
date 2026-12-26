# UX

## Reach

Look at every control, label, menu, message, and empty state the user sees on each screen the change touches, once for each kind of user.

## Rules

- Make the action each user can take the main control. Never keep a control the user cannot use and move their real action behind it, e.g. a user who may only do one of two create actions sees a button for that action, never a disabled button for the other one with theirs hidden in its menu.
- Hide an action the user's role never allows. Disable an action only when the user can unlock it with a step they can take, and say that step next to it, e.g. "Submit" stays disabled until the required fields are filled, and the missing field is named.
- Label each control with what happens when the user clicks it. A control that opens a menu holds variants of its own action, never a different action.
- Make the most frequent task the most convenient one: open on it, fill in what the system already knows, and offer choices before typing. Count the steps before and after the change, and never add one to a frequent task, e.g. `a returning customer orders again from the first screen with their address filled in`.
- Choose the data from the question each user opens the screen to answer in this project. Lead with the answer, follow with the data that explains it, and use the project's own words and units. Never show a field only because the record has it, e.g. `a warehouse screen opens with "3 items run out this week" and the items, not with every stock column`.
- Before choosing the largest item on a screen, write one line that names what this kind of screen or record exists to tell its reader, taken from its type and title. Make that the first and largest item. When one layout shows several kinds of record, decide it again for each kind. Never lead with a name or photo only because the record has one, e.g. `a product recall opens with the fault and what to do, with the product's photo and model number below it`.
- Before redesigning a screen, from a picture or from code, write these four lines and show them to the user, then design from them, e.g. `Screen: a water meter reading. Users: field staff on a phone. Main task: enter today's number. Shown first: the last reading and the entry field, because staff compare the two`.
  1. **Screen**: what it is for, read from its title, labels and values.
  2. **Users**: who opens it, and on what device.
  3. **Main task**: what they do on it most often.
  4. **Shown first**: the information or action that leads, and why.
- When neither the request, the picture nor the project shows who the users are or what their main task is, ask the user one question that covers it before designing. A sub-agent returns the question in its report and stops. Never fill the line with a guess that is not marked as one, e.g. `"Who opens this list most: the clerk who adds records or the manager who approves them?"`.
- Choose the form from what the user does with the data: a list or table to find and act on items, a chart to compare or see a change, one number with its meaning for a status. Never use a chart where people only look up a value, e.g. `a table of invoices with a chart of monthly income above it`.
- Picture a first-time user of each kind on the finished screen. When they could not find and finish their main task without someone explaining the screen, change the screen.

## Examples of what a literal build misses

- A role that cannot create one kind of item: the button for it disappears for that role, and the action the role can take becomes the visible button.
- Access limits applied by disabling every forbidden control: the user gets a screen full of grey controls instead of a screen with only what they can do.
- Two cards on one screen showing the same number under different titles: they become one card, or each shows a different thing.
