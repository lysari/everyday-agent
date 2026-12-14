# Reference Images

Apply these rules whenever the user provides a reference image to build or match UI.

- Write every colour the reference shows into the project's colour tokens and every other value it shows (spacing, gaps, padding, radii, font sizes, weights, line heights, letter spacing, control and icon sizes, border widths, shadows, breakpoints) on the element that shows it, e.g. `gap: 32` measured between two stacked cards written on their list.
- Take each value from the reference's pixels: sample colours from flat fills and glyph cores, and measure edges and text boxes at the image's scale. Never estimate a value by eye, e.g. a heading colour sampled from the glyph core, never "dark grey".
- When a reference image shows a cropped or partial capture of a screen, expand the layout to the full screen and complete the cut-off grid with the same values; never crop the built screen to the image's pixel bounds, e.g. a half-cropped two-column grid builds as a full two-column grid.
- When a surface sits over a background with backdrop blur, define its colour token with an opacity below 100% so the blurred background shows through; never use the opaque composite colour sampled from the image, e.g. white at 70% opacity with blur, never solid white.
- Fix each colour mismatch found when comparing the render with the reference by changing the colour token, never by overriding the colour in one component, e.g. change `border`, never give one card its own border colour.
- Fix each size, spacing or type mismatch found when comparing the render with the reference on the element that shows it, e.g. raise the card's `border-radius` on the card rule.
- Use the colour tokens from the reference on every screen of the site. Add a new colour token only for a colour the reference does not show, e.g. a table row stripe on a site whose reference has no table.
