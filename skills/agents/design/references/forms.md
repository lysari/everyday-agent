# Form Controls

Apply when building or changing a form, filter, settings row, field, date or time input, dropdown, checkbox, radio button or switch. Buttons and the look of a segmented filter are in `references/navigation.md`.

Source: Apple. Apple's products for the look of value buttons, the calendar and the phone filter sheet. Own for the opacity numbers, the one-line desktop filter bar, restyling the browser's fields and the held knob's size.

## Choosing a control

| Need | Use |
|------|-----|
| On or off, in a settings row or a grouped row on a phone or in a sheet | Switch at the row's trailing end |
| On or off, or a second view of the same content, in a toolbar or card header with a familiar icon | Icon button that fills with the accent while on |
| On or off, in a desktop form or filter bar | Checkbox with its label after it |
| One of two to five short choices | Segmented filter |
| One of two to five long choices in a desktop form | Radio buttons |
| One of a longer flat list of choices | Pop-up button that shows the current choice |
| One of a very long list | List with search |
| A date or time | Value button that opens a calendar or time picker |
| A few typed words | Text field |
| Typed sentences | Multi-line text area |

- Offer choices instead of typing wherever the possible answers are known, e.g. `a list of branches, never a text field for the branch name`.
- Never put a switch outside a settings row or grouped row, e.g. `a grid icon button in a card header that turns blue while the grid is shown`.
- Never use an icon alone for an option that has no familiar icon, e.g. `a checkbox labelled "Include drafts", never a page icon with a cross`.

## Look

- Draw a value button and a stand-alone pop-up button as a neutral grey capsule at 14% to 26% opacity with no border, showing the current value in normal text, e.g. `a grey "3 May 2026" capsule`. Turn the value to the accent colour while its picker is open.
- End a pop-up button with a small up and down chevron pair, and mark the current choice in its menu with a check mark, e.g. `"Weekly" with a chevron pair, opening a menu with a check beside "Weekly"`.
- Make on and off differ by fill and by position or mark, never by colour alone. A switch is a grey track that fills with the accent as its white knob moves across, a checkbox is an empty box with a faint border that fills with the accent and shows a white check, and an icon button is a neutral grey circle that fills with the accent and turns its icon white, e.g. `a filled box with a check beside "Include drafts"`.
- While a switch's or slider's knob is held, lift it into clear glass about 1.4 times its size, and return it to solid white on release, e.g. `a held knob showing the filled track through it`.
- Draw an off switch as a soft grey track with no outline and a white knob with a small shadow. Add a 1-wide outline at 3:1 or higher against the row only when the user increases contrast, e.g. `a plain pale grey track that gains a dark grey outline with that setting on`.
- On the web, restyle every date field, dropdown, checkbox and radio button to match the page. Never leave the browser's own field, arrow or calendar icon beside designed controls, e.g. `a grey value button in place of the browser's date box`.
- On a phone or in a sheet, group related controls as rows on one borderless rounded surface, with the label at the leading end, the control at the trailing end and a faint divider between rows, e.g. `"Starts" and "Ends" rows with a date capsule at the end of each`.
- In a desktop filter bar, put short labels and controls of one height on one line, straight on the page background. Never give each control its own box with a caption above it, e.g. `"From", a date capsule, "to", a date capsule, then the buttons`.
- Give a stand-alone text field a faint 1-wide border on a desktop, and no border inside a grouped row, e.g. `a "Phone" row whose number is typed straight onto the row`.
- Match a text field's width to the text it expects, stack fields vertically, and give stacked fields the same width, e.g. `a short postcode field, and first and last name fields of equal width`.

## Values and hints

- Start each choice on the value most people want, written in words. Never show an empty format pattern, e.g. `"Today" in a date capsule, never "dd/mm/yyyy"`.
- Keep a visible label beside or above a text field that has a hint, because the hint disappears on typing, e.g. `the label "Email" with the hint "name@example.com"`.
- Put a clear button at the trailing end of a filled text field on a touch screen, and open the keyboard that fits the content, e.g. `a number keypad for a phone number`.
- Check a value as soon as the user leaves its field, and keep the submit button unavailable until the required values are filled, e.g. `"Book" dimmed until a day is chosen`.

## Calendar

- Open a calendar beside the value button without leaving the screen: a popover on a wide window, and expanded under its own row on a phone, e.g. `tapping the "Starts" date unfolds a month below that row`.
- Head the calendar with the month and year as a button that jumps to another month, and previous and next arrows at the trailing end. Show the chosen day as accent text on a pale accent circle and today as accent text alone, e.g. `a pale blue circle behind 12, and a plain blue 25 for today`.

## Filters

- On a phone, put a filter with two or more controls behind one filter button at the trailing end of the top toolbar, and fill that button with the accent while a filter is on. Keep a filter with a single segmented control on the screen, e.g. `a filter button over a list of orders, and "All" and "Missed" shown above a list of calls`.
- Open the phone filter as a sheet with a round close button at the leading end and a round accent check button at the trailing end of its top row, e.g. `a cross, the title "Filter" and a blue check above the grouped rows`.
