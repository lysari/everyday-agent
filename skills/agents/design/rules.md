# Everyday Design

Build UI that looks and behaves as if one careful designer and developer made every screen: reuse the project's components and design values, keep spacing, colour and type consistent, and make every screen clear, forgiving, and usable by keyboard and screen reader.

Two sources decide a screen:
- **UX comes from the project's context**: what the user came to do, the fewest steps to do it, and the data they need to decide. When thinking is on, `thinking/domains/ux.md` holds these rules.
- **UI comes from Apple's Human Interface Guidelines first**: how each part looks and behaves. This skill's own rules fill the gaps where Apple says nothing.

Settle UX first, then UI. When the two disagree, UX decides what is on the screen, its order and its steps, and the look changes to fit within Apple's guidelines, e.g. `a large photo shrinks when it pushes the main task below the first view`.

The `Source:` line of each file says where its rules come from. Follow all three kinds the same way. When an "own" or "Apple's products" rule contradicts Apple's written guidance, follow the guidance and name the rule in the report.
- **Apple**: written in the Human Interface Guidelines, Apple's developer guides or Apple's design videos.
- **Apple's products**: seen in Apple's own apps and pictures, with no written guideline.
- **Own**: this skill's own rule or number.

Source: Apple for "Navigation and controls", "Corner radius" and "Accessibility and feedback". Own, built on Apple's advice to be clear and restrained, for "Focus and restraint". Own for "Design tokens", "Layout and scrolling", "Small details", "Borders", the 32 hit target on the web, the tab strip rule and the 8 radius limit.

These rules apply only when design is on, as the router `SKILL.md` → "Rules" resolves it.

## Focus and restraint
- Give every element one job: state a fact, offer an action, show a state, group things or identify them. Remove every gradient, glow, texture, line, badge and border that does none of these, e.g. `a forecast tile in sky blue because the sky is clear, beside a plain white tile for the step count`. A picture of the item and an icon that names a row both identify, so they stay.
- Bring richness from the content itself: show the real cover, photo, product shot, map, portrait or chart of the thing on screen, large enough to recognise. Never leave an item that has a picture as text only, and never use decoration in its place, e.g. `an album's artwork beside its title and artist`. When the real picture is missing, use a placeholder of the same size in one of the product's own colours with the item's name on it, never a grey box or an invented picture passed off as real, and name it in the report.
- Keep strong colour for the main action, a status, and content that has its own colour, such as a picture, a pass or a sky. Never spread the brand colour over controls or plain facts to brighten the screen, e.g. `a boarding pass in full brand blue below the departure time, and a customer number in plain text`. When coloured content competes with the focal point, place it lower or make it smaller.
- Give each main screen one memorable detail that helps with the screen's task and is made from its own content: draw or arrange the real items, places or progress in a way only this product would, in or beside the focal card. Never mistake decoration for it: no glow, pattern or shape that could sit in any app, e.g. `a train ticket whose route is a small line with its real stops, the current one filled`. Leave it out of forms, settings, long lists and empty cards.
- Order content by importance from the top and the leading side, give each screen and each card one focal point there, and make it lead by size, contrast or position. Never let a background, picture frame or decoration draw the eye before it, e.g. `a large arrival time at the top left over a plain surface, with the platform and seat in small type below`.
- Show rank through position, grouping, size and weight first, and add colour only for an action, a state or a category. Never add an effect to make a plain layout look finished, e.g. `a bold name over a grey date, never a tinted glow behind both`.
- Say each fact once in a view. Never repeat it as a number, a sentence and a badge, e.g. `"3 unread" beside the title, with no badge and no line saying there are three messages`.
- Leave free space empty once the content is complete. Never fill it with a pattern, a shape or a larger copy of the content, e.g. `a ticket whose middle stays blank between the seat details and the barcode`.
- Before reporting a UI change done, look at the rendered result in light and dark, with empty, typical and long content. Shrink or blur it until text is unreadable and fix it when the first thing you notice is not the focal point. Then hide each decorative element in turn and delete it when no meaning is lost, e.g. `a divider that groups nothing is deleted`.
- When you cannot render the result, say in the report that nobody has looked at it. Never call an unseen screen finished, e.g. `"Not checked by eye: no browser was available"`.

## Design tokens
- Make design tokens only for colours, font families and easing curves, each in the file the project's styling framework rules name. Never make a token for a size, spacing, radius, type value, border width, shadow or duration, e.g. `gap: 28` on the list, never a `space-lg = 28` token.
- Write each of those values on the element that shows it, and change it at a breakpoint inside that element's rule, e.g. a page heading writes `font-size: 18`, never reads an app-wide `heading-size` token.
- Read every colour, font family and easing curve from its token, a shadow's colours included. Never write a colour literal in a component, e.g. a heading reads `text`, never `#222222`.
- Read a token directly. Never declare a component or feature token whose whole value is one other token, e.g. a panel edge reads `border`, never a `panel-edge` token set to `border`.

## Layout and scrolling
- Stretch a full-screen app layout across the whole viewport. Never cap the outer shell at a maximum width that leaves empty margins on wide monitors.
- On desktop, lock the app shell to the viewport height and scroll the content pane and the sidebar list separately. Never let the page scroll the header or sidebar off screen.
- Put subsection navigation in a layout-level secondary sidebar or split pane, never in a column inside the scrolling content, e.g. a secondary sidebar beside the content pane, never a sidebar inside the page body.
- Let the parent layout give the main panel the space left under headers and toolbars. Never place content with a hardcoded offset or fixed position, e.g. a column layout whose main panel fills the remaining height, never an `86` offset from the top.
- Wrap tables and multi-column grids in a full-width container that scrolls horizontally. Never let a wide table scroll the whole page or clip its columns.
- Give a new screen in an existing project or module the layout containers and structure of its sibling views. Never invent wrapper markup or positioning that conflicts with the module's layout.
- Space the items inside a group clearly tighter than the gap between groups, and align icons, labels and trailing controls to one baseline, e.g. `6 between a label and its input and 24 between form sections, never 12 everywhere`.
- Separate major page sections with generous vertical space or alternating canvas tones, and anchor each card's focal element to the grid. Never cram stacked cards edge to edge with uniform small gaps or leave a lone widget in a mostly empty side column, e.g. `full-width sections alternating light canvas and pure surface, never a narrow column holding one callout over empty space`.

## Navigation and controls
- Never fit a horizontal tab strip or segmented control into a column too narrow for its labels. Use a vertical list, a dropdown or scrolling pills there, e.g. a vertical list of category links in a 240-wide sidebar, never five horizontal tabs.
- Never enclose a toolbar, header or breadcrumb row of pill buttons or badges in an outer pill or bordered box. Keep the row's container transparent, e.g. pill buttons on a transparent header strip. Icon buttons with no background of their own share one container per group instead, e.g. `back and forward arrows in one glass capsule`. A segmented filter, where only the selected item is a pill, follows `references/navigation.md`.
- Give every control a hit target of at least 32 for a pointer on the web, 44 on touch, and the size in `references/platforms.md` in a native app, with distinct rest, hover, active, disabled and keyboard focus states, e.g. `a 16 icon in a 32 hit area with a hover tint and a focus ring, never a bare 16 glyph with no feedback`.
- Keep the accent colour for the one main action or active selection in a view, and keep other chrome and actions neutral, e.g. `one filled submit button beside neutral secondary actions, never three brightly coloured buttons in one toolbar`.
- Use simple one-colour icons in one consistent style, as `references/icons.md` says. Never use a shaded, multi-colour picture as an interface icon, e.g. `an outline folder in the accent colour beside its name`.

## Small details
- Look at the rendered screen again at 3 times its size, one group at a time, before reporting it done, and fix every edge, gap, weight or centre that is off by 1 or more, e.g. `a label 2 above the middle of its button`. Load the project's real font first, because a substitute font hides these faults, and say so in the report when the real font is not available.
- Centre a label in its button, segment, day or badge by the height of its capital letters, to within 0.5, e.g. `10.2 above a capital letter and 10.5 below its baseline`. Correct it by trimming the text box to the letters. Never push it with uneven padding. Measure the drawn letters in an enlarged picture, never the sizes the font states, and measure again after every correction.
- Put a name and its value in one row on one shared baseline even when their sizes differ, e.g. `a 17 "Storage" and a 22 "48 GB" standing on the same line`.
- End a trailing arrow or icon where the content above and below ends, by its visible shape and not by its empty box, e.g. `a chevron's tip on the same edge as the bar above it`.
- Never let supporting text or a smaller number look heavier than the focal one in the same card, e.g. `three semibold parts under a semibold total, never bold parts`.

## Corner radius
- Give an inner element that fills a padded rounded container, such as a picture, field or highlight, the outer radius minus the padding, and `0` when the padding is at least the outer radius, e.g. padding `8` inside radius `24` gives `16`, and padding `16` inside radius `12` gives `0`.
- Give a separate card, tile or row group inside a rounded panel, sheet or dialog the container's radius minus the padding too, so both corners share one centre, e.g. `row groups with a 20 radius inside a dialog with a 40 radius and 20 padding`.
- When that radius comes out below 8, give the card, tile or row group the radius of the page's other cards instead, e.g. `six tiles with a 28 radius inside a panel with a 28 radius and 48 padding`.

## Borders
- Give a card, panel, callout, alert or list item no border or one border of the same width and colour on all four sides. Never mark it with a coloured bar along one edge, drawn as a one-side border, an extra layer or an inset shadow, e.g. `a warning callout with a tinted background and a warning icon, never a 4-wide coloured left border`.

## Accessibility and feedback
- Pair every status colour with a text label, icon or shape, e.g. `an overdue badge with a warning icon or "Overdue" label in the error colour, never a bare red dot`.
- Make every control, menu, popover and dialog work by keyboard (`Tab`, `Enter`, `Space`, and `Escape` to dismiss), and return focus to the control that opened an overlay when it closes, e.g. `Escape closes a popover and focus returns to its trigger button`.
- Give a destructive or irreversible action an undo or a confirmation that names the item and the consequence, e.g. `deleting a row shows an undo banner or a dialog naming the row`.
- Keep the user's input after a failed submission and show each error beside its field. Never clear a form on a validation error, e.g. `a rejected form keeps every value with the message beside the invalid field`.

## References

Before building or changing UI, read every file below whose topic it touches and design from its rules, with no web search on a topic it covers, e.g. `read references/navigation.md before designing a header`. Research Apple's Human Interface Guidelines only for a component or platform no file covers, or when the user asks for the latest guidance, e.g. `a watch face`.

| Topic | File |
|-------|------|
| App screen for a phone, tablet, desktop, watch, TV or headset: text and control sizes, text styles, platform habits | `references/platforms.md` |
| Glass, blur, floating bars, nested surfaces and dividers, dark mode, high contrast | `references/materials.md` |
| Overlays, menus, lists and row actions, app navigation, toolbars, empty and loading states, charts, glanceable tiles | `references/components.md` |
| Colours, shade scales, palettes, gradients, fades, glows, tints | `references/color.md` |
| Shadows, raised or pressed surfaces, edge highlights, depth in dark mode | `references/shadows.md` |
| Cards, tiles, card rows and grids, hero or featured cards, pills and avatars on cards | `references/cards.md` |
| Site header, menu, mobile menu, segmented filter, button | `references/navigation.md` |
| Forms, filters, fields, date and time inputs, dropdowns, checkboxes, radio buttons, switches | `references/forms.md` |
| Type sizes, weights, line heights, headings, text hierarchy, captions | `references/typography.md` |
| An image of a UI to redesign, build or match | `references/reference-images.md` |
| Choosing, styling or drawing icons | `references/icons.md` |
| Worked icon examples: outline, filled, state badge, derived type | `references/icon-examples.md` |
| Animations, transitions, motion | `references/motion.md` |

## Changing these rules

Before adding or changing a rule here, read and follow `workflows/update.md`. Read Apple's page on the topic first, and update the file's `Source:` line in the same edit when the new rule's source differs from what the line says.
