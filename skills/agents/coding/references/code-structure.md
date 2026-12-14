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

## Comments and docs
- Choose a name that says what the code does before you write a comment, e.g. `calculateDiscountedPrice`, never `calc` with a comment that explains it.
- Write no comment by default. Most code, and most fields, need none.
- Write a comment only for what a reader would get wrong without it: a hidden constraint, a side effect, a unit, a workaround, or a reason the code cannot show, e.g. "Rounds to the nearest 100, as the tax rule requires."
- Never comment a field, property or parameter whose name and type already say what it holds, e.g. no comment on `discount: number | null` that says when it is null.
- Write a comment on a null, empty or missing case only when the caller would expect a value there, e.g. "Null when the order was paid in cash, so no card fee applies."
- Keep each comment to three lines or fewer.
- On a function that code outside the project calls, document the parameters, results and errors its signature does not state. The three-line limit does not apply to it.
- Never write a comment on a function whose name and signature already tell the caller everything, exported functions included.
- Never write a comment that restates the code, or one that describes the steps of an implementation.
- Never write section banners, such as a `Handlers` divider line between blocks of code.
- When you edit a file, keep its comments that say what the code cannot, and correct each one your change makes wrong. Never move them to `docs/`.
- Never copy the comment density of nearby code.
- Write a `docs/<page-name>.md` for each page, grouped by topic, e.g. `docs/order-list.md`.
- Write a `docs/<file-name>.md` for any other file only when it has a flow that names and a short comment cannot carry. Never write a doc that restates the code.
- Add a `docs/<file-name>.md` or `docs/<page-name>.md` without being asked. It is the one kind of doc you may add unasked.
- When you create the `docs/` folder, create `docs/.gitignore` holding only `*` in the same change, so the docs stay out of version control.
- Never add, edit or delete `docs/.gitignore` in a `docs/` folder that already exists.
- When the project's `AGENTS.md`, its `.agents/project-rules.md` or its framework rules set where comments and docs go, follow them.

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
