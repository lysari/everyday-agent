# Reference Images

Apply when the user provides a reference image to build or match UI.

- Write every colour the reference shows into the project's colour tokens, and every other value it shows (spacing, radii, type values, control and icon sizes, border widths, shadows, breakpoints) on the element that shows it, e.g. `gap: 32` measured between two stacked cards written on their list.
- Take each value from the reference's pixels: sample colours from flat fills and glyph cores, and measure edges and text boxes at the image's scale. Never estimate by eye, e.g. a heading colour sampled from the glyph core, never "dark grey".
- When the reference is a cropped or partial capture, expand the layout to the full screen and complete the cut-off grid with the same values. Never crop the built screen to the image's bounds, e.g. a half-cropped two-column grid builds as a full two-column grid.
- When a surface sits over a background with backdrop blur, give its colour token an opacity below 100% so the blurred background shows through. Never use the opaque composite colour sampled from the image, e.g. white at 70% opacity with blur, never solid white.
- Fix a colour mismatch between the render and the reference by changing the colour token, never by overriding the colour in one component, e.g. change `border`, never give one card its own border colour.
- Fix a size, spacing or type mismatch on the element that shows it, e.g. raise the card's `border-radius` on the card rule.
- Use the reference's colour tokens on every screen of the site. Add a colour token only for a colour the reference does not show, e.g. a table row stripe on a site whose reference has no table.
