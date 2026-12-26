# Navigation Bars, Menus and Buttons

Apply when building or changing a website's header, a dropdown or full-width menu, a mobile menu, a segmented filter, or a button.

Source: own for "Top bar", "Opened menu" and "Small screens", which are for websites. Apple for "Segmented filter" and "Buttons", with the button sizes, label weights, grey second button and white button on a photo from Apple's products or own.

## Top bar

- Keep a site's top bar thin, one row and fixed: 44 to 48 tall, with small regular-weight labels in near-black at about 80% opacity. Never use bold labels, filled items or an accent colour in it, e.g. `12 regular labels in a 44 bar, darkening to full strength on hover`.
- Make every bar item as tall as the bar and pad it sideways, so the small label has a full hit area, e.g. `a 12 label inside a 44-tall link with 8 on each side`.
- Order the bar as logo, sections, then search and cart or account, spread evenly across the content width. Draw the logo and utilities as single-colour glyphs with accessible names, e.g. `a search glyph named "Search" at the right end of the row`.
- Fill the bar with the page's base colour at about 80% opacity over a 20 blur with raised saturation, so colours passing under it stay lively, e.g. `white at 80% with a 20 blur and 180% saturation`.

## Opened menu

- Open a section's menu as one full-width panel attached to the bar, and switch the bar and panel to the same opaque surface while it is open. Never leave a seam, border or shadow between them, e.g. `a bar and panel sharing one near-white fill`.
- Cover the page below an open menu with a light translucent layer and a blur, and close the menu when it is clicked. Never use a dark overlay over a light page, e.g. `pale grey at 40% with a 20 blur`.
- Split the panel into a wide first column of main destinations in large semibold type and narrower columns of secondary links in small semibold type, each under a small muted heading. Never give every link one size, e.g. `24 semibold section links beside 12 semibold support links, under 12 regular grey headings`.
- Line the panel's first column up with the bar's logo, and separate its columns with space only, e.g. `three columns on open surface with no dividers or boxes`.
- Animate the panel's height and fade the page cover together over 250 to 320ms, with the curve from `references/motion.md` but no overshoot, because the panel is attached to the bar, e.g. `the panel growing over 250ms while the blur fades in over 320ms`.

## Small screens

- On a narrow screen, keep the logo, search, cart or account and one menu button in the bar, each with a hit area at least 44 square. Never shrink or scroll the full link row, e.g. `four 48-square items in a 48-tall bar`.
- Open the menu as a full-screen surface with one large semibold link per row, and turn the menu button into a close button in the same spot, e.g. `28 semibold rows spaced 46 apart with the close glyph at the top right`.
- Show a section's own links by replacing the list on the same surface, with a back button at the top left, e.g. `"Sofas" opening its four links with a back arrow above them`.

## Segmented filter

- Use a segmented filter for two to five short, equal choices that change the view in place, with text or icons but never both, e.g. `"Day", "Week" and "Month"`.
- Draw a segmented filter as one neutral grey rounded track of plain text labels with segments of equal width, and mark only the selected one with a raised pill: white with a soft shadow on light, and a lighter grey than the track on dark. Never fill it with near-black or give unselected labels their own fill or border, e.g. `a pale grey track with one white pill under "Week"`.

## Buttons

- Use one fully rounded button shape in up to three heights, scaling the label and side padding with the height, e.g. `44 tall with a 17 label and 21 padding, 36 with 14 and 15, 24 with 12 and 10`. Set the label of a button that acts in Semibold, and a value shown inside a control in Regular, e.g. `a semibold "Save" beside a regular "3 May 2026"`. On a touch screen, extend a shorter button's pressable area to 44.
- Pair one accent-filled main button with a second button of the same height and shape in a neutral grey fill, with normal text and no border, or with a plain text link on a marketing page. Never outline the second button or fill both with the accent, e.g. `a blue "Save" beside a grey "Cancel"`.
- On a photo or a coloured surface, make the main button white with near-black text, never accent-filled, e.g. `a white "Watch now" pill over a film still`.
- Draw previous and next buttons as neutral translucent circles under the end of a scrolling row, and fade the one that cannot move, e.g. `two 36 grey circles with the left one dimmed at the start of the row`.
