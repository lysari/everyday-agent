# App Components

Apply when choosing or building an overlay, menu, list, app navigation, toolbar, empty or loading state, chart or glanceable tile. Sizes per device are in `references/platforms.md`.

Source: Apple. Own for the undo banner, hiding row actions until hover, the size and look of an empty card, and periods that have not finished.

## Choosing an overlay

| Need | Use |
|------|-----|
| A problem or a serious, unexpected loss that needs a decision now | Alert |
| Choices that follow an action the user just started | Action sheet (a small choice dialog on wide screens) |
| Commands the user asks to see | Menu |
| Commands for one item | Context menu |
| A few related controls or details, on a wide screen | Popover |
| One short, separate task | Sheet |
| Controls used repeatedly while watching the result | Side panel that does not block the page |
| A long or immersive task | Full screen |
| A way back from an action that just finished | Undo banner |

- Show one overlay at a time, closing the first before opening the next. Only an alert, or the question about discarding typed work, appears above another overlay, e.g. `a popover closes when another toolbar button opens its own`.
- On a narrow screen, show a popover's content as a sheet, e.g. `filter options in a popover on a desktop and a bottom sheet on a phone`.
- Never ask for confirmation of a common action that can be undone, e.g. `deleting a message offers undo and shows no alert`.
- Show the undo banner at the bottom, above any tab bar, with the item's name and one "Undo" button, and keep undo available another way afterwards, e.g. `"Deleted 'Buy paint'" with "Undo", and a recently deleted list`.
- Never show an alert at launch or for information that needs no decision. Put it in the page, e.g. `an "Offline" line above the list`.

## Alerts and action sheets

- Title an alert with what happened or will happen, and name each button with a verb. Use "OK" only when there is nothing to decide, e.g. `"Delete 3 photos?" with "Delete" and "Cancel"`.
- Put the most likely button last in a row or first in a stack, and always include "Cancel" beside a destructive choice, e.g. `"Cancel" then "Save" from left to right`.
- Never give a destructive button the main filled style or make it the Return key's default. Colour it as destructive when the user did not ask for that loss, and leave it plain when the alert only confirms what they chose, e.g. `a red "Discard changes" after closing a form, and a plain "Empty bin" after choosing to empty it`.
- In an action sheet, put the destructive choice at the top in the destructive colour and "Cancel" at the bottom, with at most four buttons on a small screen, e.g. `"Delete draft", "Save draft", "Cancel"`.

## Sheets and popovers

- Title a sheet with its task and give it "Cancel" and "Done" or a close button. Ask before closing when typed work would be lost, e.g. `swiping down on an edited form offers "Discard changes"`.
- On a phone, let a sheet whose first items are enough rest at half and full height with a grab handle, and open a sheet for writing or a long form at full height only. Close both with a swipe down, e.g. `a share sheet at half height, and a new message at full height`.
- Point a popover at the control that opened it without covering it, and save its changes when the user clicks outside, e.g. `an event's time edited in place and kept on dismiss`.

## Menus

- List the most used items first, in groups split by separators, with submenus one level deep and about five items at most, e.g. `"Copy", "Paste" and "Duplicate" above a separator`.
- Give every item in a group an icon or none, and end a label with "…" when the action asks for more input, e.g. `"Rename…"`.
- Dim an unavailable item in a normal menu and leave it out of a context menu, e.g. `a dimmed "Paste" in the Edit menu and no "Paste" in the context menu`.
- Keep a context menu short, in at most three groups, with destructive items last, and make each of its commands available somewhere visible too, e.g. `"Archive" in both the row's context menu and the detail toolbar`.

## App navigation

- Use a bottom tab bar on a phone for three to five main areas, and turn it into a sidebar or top tabs on a wide window, e.g. `the same four areas as tabs on a phone and a sidebar on a desktop`.
- Use tabs to move between areas and a toolbar to act on the current view. Never mix the two, e.g. `"Library" is a tab and "Add" is a toolbar button`.
- Give each tab a filled icon and a one-word label, keep every tab visible and enabled, and explain an empty area inside it, e.g. `an empty "Saved" tab that says how to save something`.
- Limit a sidebar to two levels and let people hide it. Show deeper levels as a list pane between the sidebar and the detail, e.g. `folders, then messages, then the message`.
- Keep a badge for something that needs attention now, e.g. `a red count for unread messages, never for a new feature`.

## Toolbars and buttons

- Group toolbar items by function into at most three groups, navigation first and the one main action alone at the end, e.g. `back, then edit tools, then a filled "Done"`.
- Keep a text button in its own group, away from icon buttons, e.g. `"Select" separated from the share icon`.
- Title a screen with what it shows, never with the app's name, e.g. `"Invoices"`.
- Make buttons that offer alternatives the same size and mark the preferred one by style, e.g. `a filled "Continue" and a grey "Not now" with equal widths`.
- Show progress inside the button that started a slow action and keep its width, e.g. `"Pay" becoming a spinner with "Paying…"`.

## Lists

- Keep row text to a title and one short detail, and cut long names in the middle when their end matters, e.g. `"Report-2026…final.pdf"`.
- Fill the selected row with the accent and white text in the pane being used, and with a visible grey when another pane is in use, e.g. `a selected folder turning from blue to grey when the user clicks into the message list`.
- Keep the selected row highlighted when it drives a detail pane, and only flash it when it opens a new screen, e.g. `a highlighted message beside its open text`.
- Hide a row's secondary actions until hover, focus or selection, or put them in one overflow menu. Never show edit, duplicate, share and delete buttons on every idle row, e.g. `action icons that appear on hover or keyboard focus beside one overflow menu`.
- Use an information button only to show details about the row, and a chevron only to open the next level, e.g. `a chevron on "Notifications" in settings`.
- Sort a table by a click on its column heading and reverse the order on a second click, e.g. `"Amount" sorted high to low, then low to high`.

## Empty states

- When a list, card or tile has no items, replace its content with one short plain sentence. Never show a hero-size zero, an empty chart or a sentence beside a zero that says the same, e.g. `"No saved routes" in secondary text where the routes would be`. A measured zero, such as steps walked today, stays a value.
- Name the next step when the user can take one, and give it one button. When empty means the work is done, say that instead, e.g. `"No saved routes" with "Plan a route", and "You're all caught up" in an inbox`.
- Keep an empty card's title, icon, surface and link the same as when it is full, put the sentence directly under the title, and let the card shrink to fit. Never keep the full height around a blank middle, e.g. `a white bookings card of two lines above a taller card with content`. In a row of equal-height cards, keep the row's height.
- Never give an empty card artwork, colour or a badge the full card does not have, e.g. `the same plain surface with one grey line`.
- When a whole screen is empty, centre one simple icon, one sentence and one action. Never put information there that people need later, because it disappears with the first item, e.g. `a folder icon, "No documents yet" and "Upload a document"`.

## Loading and progress

- Show the page's structure or older content at once and fill it in as data arrives. Never hold a blank screen, e.g. `placeholder rows shaped like the real rows`.
- Use a bar when the end is known and a spinner when it is not, keep one style from start to finish, and keep it moving, e.g. `an upload bar from 0 to 100%`.
- Name the work beside a progress bar in words that inform, and let people cancel it when that is safe, e.g. `"Uploading 4 of 12 photos" with "Cancel", never "Loading"`.

## Charts

- Write the chart's main message as text above it, and make the data stronger than its axes and gridlines, e.g. `"You slept 40 minutes more this week" over pale gridlines`.
- Draw every bar or line of one series in its one category colour, and use grey only for a mark that means something else, such as the period it is compared with or a value outside the state shown. Never pick out one mark in a different colour without a label that says why, e.g. `seven orange bars for a week of steps, or this week in orange beside last week in grey`.
- Let the number of values set the thickness of the bars, keep a gap between them, and write their labels outside the marks, e.g. `seven wide bars for a week and thirty thin ones for a month in the same plot width`.
- When parts add up to a total, show them as one whole split into its parts, with the total leading. Never lay the total and its parts out as equal cards, e.g. `total orders above one bar split into delivered, returned and cancelled`.
- Start a bar chart's axis at zero. Start a line or point chart's axis higher when zero would hide the differences that matter, and use a fixed range when the lowest and highest values mean something, e.g. `steps from 0, heart rate from 50 to 150, battery from 0% to 100%`.
- Label ticks with a short, familiar sequence, and separate touching colours with a gap, e.g. `ticks at 0, 5, 10 and stacked bars with a 1-wide gap`.
- Tell series apart by shape, pattern or a direct label as well as by colour, e.g. `red circles for the high reading and black diamonds for the low one`.
- Show the important values without a tap or hover. When a chart can be explored, make the whole plot area the target and let the keyboard move along the X axis, e.g. `the week's average above the bars, and a drag across them that shows each day`.
- Draw the same data with the same chart type and colours at every size, and give screen readers real values with their date or place. Never describe a trend with words such as "almost" or "rapidly", e.g. `"6 June, 4,120 steps" on the small and the full chart`.
- Draw a period that has not finished differently from the finished ones, and write the date its data ends beside it, e.g. `a dashed last segment labelled "as of 12 March"`. Never compare it with a full period as if both were complete, e.g. `"already 80% of last year", never "down 20%"`.

## Glanceable tiles

Apply these to widgets, live status cards and dashboard summary tiles.

- Show one idea per small tile and add related detail as the tile grows. Never enlarge the same content to fill the space, e.g. `today's temperature when small, and the week when large`.
- Use a 16 margin, text of 11 or larger, and inner corners that follow the tile's own corners, e.g. `an inner chart with a radius of 8 inside a 24 radius tile with 16 padding`.
- Open the exact item when the tile is pressed, e.g. `a delivery tile that opens that order`.
- Make the tile work in one colour, without relying on hue, e.g. `up and down shown by arrows as well as green and red`.
- End a live status card when its event ends, and update it only when something changed, e.g. `a delivery card that disappears after arrival`.
