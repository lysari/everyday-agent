# Reference Images

Apply when the user provides an image of a UI. The request decides which section applies: a redesign or an improvement of the screen in the image follows "Redesign", and everything else follows "Build or match".

Source: own.

## Redesign

- Take the content from the image and the look from the design rules and the project's own design values. Never copy the image's colours, sizes, spacing, shadows, icon style or layout, e.g. `a crowded table with a purple gradient header becomes a plain list in the project's accent`. Keep the brand's logo and its one brand colour when the image shows them.
- Open the image file at full size and list every label, value, action and state in it before designing. Keep each one, in the image's language and wording, e.g. `12 fields, 3 buttons and 1 status listed, then found again in the finished screen`.
- Write the leading line as one short sentence that joins the values the reader needs together, even when the image shows them in separate fields. Add no fact the image does not show, e.g. `"Order 418 is late" as the title, from an "Order no." field and a "Status" field`.
- Never guess text that cannot be read. Write a visible placeholder in its place and name it in the report, e.g. `"[unreadable]" beside "Serial no."`.
- List in the report every item that was moved, merged, renamed or left out, each with its reason, e.g. `"Printed by" moved to the page's end, because no reader decides anything from it`.
- Compare the finished screen with the old one side by side. When the main task takes as many steps and the leading information is no easier to find, redesign it again, e.g. `only the colours and corners changed`.

## Build or match

- Write every colour the reference shows into the project's colour tokens, and every other value it shows (spacing, radii, type values, control and icon sizes, border widths, shadows, breakpoints) on the element that shows it, e.g. `gap: 32` measured between two stacked cards written on their list.
- Take each value from the reference's pixels: sample colours from flat fills and glyph cores, and measure edges and text boxes at the image's scale. Never estimate by eye, e.g. a heading colour sampled from the glyph core, never "dark grey".
- When the reference is a cropped or partial capture, expand the layout to the full screen and complete the cut-off grid with the same values. Never crop the built screen to the image's bounds, e.g. a half-cropped two-column grid builds as a full two-column grid.
- When a surface sits over a background with backdrop blur, give its colour token an opacity below 100% so the blurred background shows through. Never use the opaque composite colour sampled from the image, e.g. white at 70% opacity with blur, never solid white.
- Fix a colour mismatch between the render and the reference by changing the colour token, never by overriding the colour in one component, e.g. change `border`, never give one card its own border colour.
- Fix a size, spacing or type mismatch on the element that shows it, e.g. raise the card's `border-radius` on the card rule.
- Use the reference's colour tokens on every screen of the site. Add a colour token only for a colour the reference does not show, e.g. a table row stripe on a site whose reference has no table.
