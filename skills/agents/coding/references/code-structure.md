# Code Structure

## Prefer simple over clever

- Write the most direct and boring code that solves the problem.
- Do not introduce a new abstraction, helper, service, mapper, factory, or utility unless:
  - The same logic already appears in 3 or more places, **or**
  - The user explicitly asked for it.
- A step split out of a long function, as "Size and shape" says, is not a new helper.
- Keep helper logic inline in the file that uses it until 3 callers share it. Split UI regions into files as `references/file-organization.md` says.
- Prefer a little duplication over an abstraction that forces the reader to jump between files.
- Avoid patterns that add indirection without clear benefit (extra mappers, converters, adapters, strategy objects, etc.) unless the project already uses that pattern heavily.

## Size and shape
- A function does one thing and fits on one screen (50 lines).
- Split a function into named steps in the same file when it is longer than that, when it runs several steps and writes one out in detail (a loop, a calculation, a request it builds), or when a block in it needs a comment to explain what it does. Do it even when fewer than 3 places call each step, e.g. `placeOrder` calls `checkStock`, `chargeCustomer` and `sendReceipt`.
- Never split out a single call that only passes on values the caller already has. Keep it beside the step calls, e.g. `db.saveOrder(order)`.
- Never split out a single filter of a list that one place uses.
- Write a function that runs steps as calls to those steps, with the steps below it in the file. Never put one step's details beside the calls, e.g. `placeOrder` calls `chargeCustomer(order)` and never builds the payment request itself.
- A file stays small enough to read in one pass. Split by responsibility when it grows past what the project's other files look like.
- Keep nesting shallow: return early for error and edge cases instead of wrapping the main path in `if` blocks.
- Limit function parameters to what is needed. Group related ones into an object when there are more than three.
- Never add a boolean parameter that picks which of two jobs a function does. Write two functions, e.g. `exportOrders()` and `exportPaidOrders()`, never `exportOrders(true)`.
- Put the code those two functions share in one step both call, e.g. `formatRows(orders)`. Never copy it into each.
- A boolean that is the value being stored or shown is not a flag, e.g. `setVisible(true)`.
- Never change data the caller can see in a function whose name starts with a reading or asking word (`get`, `find`, `lookup`, `is`, `has`, `can`), a saved counter included, e.g. `isPasswordValid` never starts a session; the caller calls `startSession`.
- A name that also says the change is allowed, e.g. `getOrCreateCart`.
- When the request gives a reading name to a function that must also change data, keep the requested name and tell the user.
- Give a condition with three or more parts a named variable in the function that tests it, e.g. `canCheckout = hasItems and hasAddress and not isBlocked`, then `if canCheckout`.

## Explicit over generated
- Write each fixed item (a form field, a table column, a menu entry, a route) out as its own line, so it is easy to read and customize on its own.
- Do not build a config array plus a loop to produce a fixed list of items.
- Loop only over data whose count changes at runtime (rows the user adds or removes, records from a server).

## Reuse and abstraction
- Search for an existing helper before writing a new one.
- When an existing helper does part of the job, extend it in place so every current caller still passes its tests, e.g. let `optionOf(key)` also accept a key read as text. Never add a near-copy beside it.
- Never add a parameter, option, or branch that no caller uses today.
- Use the project's existing libraries and patterns before adding a dependency.

## Comments

Comments live in the code, next to what they explain. Never write a separate doc file (e.g. a `docs/` folder) to explain code.

### Comment level

Resolve the level once per request, in this order:

1. **User request**: the current request names a level, or asks for one in any wording. Match by meaning, not exact words; the phrases below are examples. When the request says nothing about comments, go to the next step.
   - `none`: "comments: none", "no comments", "comments off", "without comments", "skip comments".
   - `natural`: "comments: natural", "natural comments", "minimal comments", "only needed comments".
   - `documented`: "comments: documented", "document the exports", "more comments".
   - `full`: "comments: full", "full comments", "detailed comments", "document everything", "comment everything".
2. **Project config**: the `comments` field in the project's `.agents/config.json`.
3. **Project rules**: the project's `AGENTS.md`, `CLAUDE.md` or `.agents/project-rules.md` sets how to comment.
4. **Skill config**: the `comments` field in `config.json` at the skill root:
   ```json
   {
     "comments": "natural"
   }
   ```
5. **Default**: `natural`, when no step above gives a valid level.

The value must be `none`, `natural`, `documented` or `full`. When a step gives anything else, skip that step, go on to the next one, and tell the user which file held the bad value. When step 2 decides and the project's `AGENTS.md`, `CLAUDE.md` or `.agents/project-rules.md` asks for a different level, tell the user which level was used and which file asked for another.

| Level | Write |
|-------|-------|
| `none` | No comments, doc comments included. Reasons go into names; any a name cannot hold are reported to the user. |
| `natural` | A comment only where it is most needed: what a reader would get wrong without it. |
| `documented` | Everything `natural` allows, plus a short doc comment on each exported function, class or type and a comment on each block whose logic takes more than a moment to follow. |
| `full` | Full comments: a doc comment on every function, method, class and type, with its parameters, result and errors; a comment on each field whose meaning, unit or empty case the name and type do not state; a short header on each new file saying what it is for; and a comment on each step a new reader would stop at. |

### At every level
- Choose a name that says what the code does before you write a comment, e.g. `calculateDiscountedPrice`, never `calc` with a comment that explains it.
- Never write section banners, such as a `Handlers` divider line between blocks of code.
- Never leave commented-out code.
- Never write a comment that disagrees with the code. When you edit a file, correct each comment your change makes wrong.
- Write each reason once, in the comment closest to the code it explains, e.g. the tax-rule reason on the rounding function only, not also on the constant and the caller. An exported function's doc comment may still state what callers get, e.g. "rounded to the nearest 100", without repeating why.
- "Code outside the project" means the public API of a package other projects install, or an endpoint, command or hook that other systems call. An `export` used only inside the same app does not count.
- When you edit a file, keep its existing comments that say what the code cannot, even at `none`.
- Never copy the comment density of nearby code. Follow the level.
- Tool directives are not comments and are allowed at every level, e.g. `// @ts-expect-error`, `# noqa`, `//go:build`, a shebang, a license header the project requires.

### `none`
- Write no new comment, doc comments included.
- Carry each reason a reader needs in a name, e.g. `roundToTaxRuleUnit` or `TAX_RULE_ROUNDING_UNIT_RIEL`.
- When no name can hold a reason a reader would get wrong without (a hidden constraint, a side effect, a workaround), leave it out of the code and list it for the user in your report, e.g. "Not commented (none): `price` is in riel; the request fixed the field name." Do not list a reason a name already carries.

### `natural`
- Write no comment by default. Most code, and most fields, need none.
- Write a comment only for what a reader would get wrong without it: a hidden constraint, a side effect, a unit, a workaround, or a reason the code cannot show, e.g. "Rounds to the nearest 100, as the tax rule requires."
- Never comment a field, property or parameter whose name and type already say what it holds, e.g. no comment on `discount: number | null` that says when it is null.
- Write a comment on a null, empty or missing case only when the caller would expect a value there, e.g. "Null when the order was paid in cash, so no card fee applies."
- Keep each comment to three lines or fewer.
- On a function that code outside the project calls, document the parameters, results and errors its signature does not state. The three-line limit does not apply to it.
- Never write a comment on a function whose name and signature already tell the caller everything, exported functions included.
- Never write a comment that restates the code, or one that describes the steps of an implementation.

### `documented`
- Follow every `natural` rule, except that each exported function, class and type gets a doc comment in the language's own format (JSDoc, docstring, GoDoc, PHPDoc) saying what it is for, e.g. "Applies the member discount and tax to a cart total." When that line would only repeat the name, make it say what the name does not, e.g. "Checks the format only, not whether the coupon exists." on `isValidCouponCode`.
- Keep that purpose line to one or two lines. On a function that code outside the project calls, add below it the parameters, results and errors its signature does not state, as `natural` asks; that part has no length limit.
- Add a comment of one or two lines above a block whose logic takes more than a moment to follow, e.g. a regex, bit operation, date calculation, or business rule. Saying in words what a regex accepts, e.g. "Three uppercase letters, a dash, then four digits", is not restating the code.
- Never write a comment that restates a single line of code.

### `full`
- Follow every `documented` rule, except these `natural` limits, which do not apply: "write no comment by default", the three-line limit, "never comment a function whose name and signature already tell everything", and "never describe the steps of an implementation".
- Still never comment a field whose name and type already say what it holds, and never write a comment that restates a single line of code.
- Write a doc comment in the language's own format (JSDoc, docstring, GoDoc, PHPDoc) on every function, method, class and type, naming its parameters, its result and the errors it raises. Leave out the errors part when it raises none, and leave out a parameter whose name and type already say everything, e.g. no `@param items - The order lines.`
- Start each doc comment with a purpose line, private functions included, unless that line would only repeat the name; then go straight to the parameters and result.
- On a one-line function, keep the doc comment short and make it add what the name does not say, e.g. the unit, the empty case, or that the result is not yet rounded. Never write one that only repeats the function's name, e.g. "Adds tax." on `addTax`.
- Comment each field whose meaning, unit or empty case the name and type do not fully state.
- Start each new file with a short header comment saying what the file is for.
- Comment each step a reader new to the code would have to stop and work out.

## Errors and values
- Handle errors at the layer that can act on them. Do not swallow them silently.
- Never throw an error to choose between two normal paths. Return a value, e.g. `findCoupon(code)` returns nothing for an unknown code, and the caller tests for that.
- When a language or library reports an expected result only as an error, catch that one error at the call, e.g. a duplicate-key error on insert.
- Replace magic numbers and repeated strings with a named constant.
- Validate input at the boundary (user input, network, files), not on every internal call.
- When code decides whether a character in user-visible or user-entered text is a digit or a letter, accept every script the app displays, never ASCII alone, e.g. `/\p{Nd}/u` instead of `/[0-9]/`. Test it with a sample in each script, such as `១២៣` beside `123`.

## Data correctness
- Store and calculate money as an integer count of the currency's smallest unit beside its currency code, or as a decimal type, never as a floating-point number, e.g. `amount: 1999, currency: "USD"`, never `price: 19.99`.
- Round money once, at the step the business rule names. Never round a value that was already rounded.
- Store a point in time in UTC or with its offset, and convert it to the user's timezone only to display it, e.g. `2026-10-22T02:00:00Z`, never `2026-10-22 09:00` with no zone.
- Store an event the user sets in their local time (a reminder, an opening hour) as the local time plus the timezone name, e.g. `09:00` with `Asia/Phnom_Penh`, never a fixed UTC time that shifts when daylight saving changes.
- Give every request that charges money, sends a message, or creates a record an idempotency key, and return the first result when the same key arrives again, e.g. a retried payment returns the existing charge.
- Record the id of each processed webhook event and skip an event whose id is already recorded.
- Disable a submit control while its request is pending, and keep the server-side idempotency check as well.

## Resources and cleanup
- Clean up what you start: remove event listeners, cancel timers, and close subscriptions when a component, screen, or service is destroyed, so memory does not leak.
- Fetch large data in pages or chunks; never pull an unbounded list of records into memory at once.

## Data and constants
- Define each piece of data once, in one file, with one fully written type that lists every field.
- Type data you read separately from data you send or collect in a form. Give an entity one type per use it has today, at most 3, kept in the same file. Never add a form type for an entity no form edits.
- Use the final shape in the UI and callers. Do not add a layer that copies the data and renames its fields.
- Use one name per concept in every layer. If the data says `order` and `line`, never also call them `purchase`, `row`, `child`, or `item`.
- Keep nesting to two levels. Move a third level into its own named constant or type.
- Build a type from another type (inheritance, or utility types such as `Omit` and `Pick` where the language has them) only when the base type lives in the same file.
- Route user-visible text through the project's i18n mechanism, the same way neighbouring code does.
- Before adding a constant, search for an existing constant for the same concept and extend it.
