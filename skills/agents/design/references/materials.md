# Materials, Layers and Dark Mode

Apply when building a bar, sidebar, sheet, popover or other floating surface, using blur or translucency, or adding a dark or high-contrast theme.

## Two layers

- Split every screen into a content layer and a control layer floating above it. Use translucent glass for the control layer only: bars, sidebars, floating buttons, menus, sheets. Never make cards, list rows or page backgrounds out of glass, e.g. `a glass tab bar over a list of solid rows`.
- Let content scroll under floating bars and reach every screen edge. Never end the content above the bar with a solid strip, e.g. `a photo grid visible through the tab bar`.
- Separate a bar from the content under it with a short blur and fade at the scroll edge, one per scrolling area, only while content is under it. Never use a decorative gradient or an opaque band there, e.g. `text blurring out as it slides below the toolbar`.
- Give a floating bar, sheet or popover a translucent blurred material with a faint edge hairline or a soft layered shadow. Never draw it as a flat opaque slab with a hard drop shadow, e.g. `a blurred header over a scrolling list with a faint bottom hairline`.
- Make a glass surface more opaque the larger it is and the more text it holds, e.g. `a nearly clear play button, a frosted toolbar and a mostly opaque sidebar`.
- Use clear glass only over photos and video, with a black layer at 35% opacity under it when the picture is bright, e.g. `clear playback controls over a dimmed snow scene`.
- Keep text and icons on glass in one neutral colour that turns dark on light content and light on dark content. Tint at most one element per bar, by filling its background, e.g. `a "Done" button with an accent fill beside grey glyphs`. A destructive menu item keeps the destructive colour on glass.
- When the user reduces transparency, replace glass with a solid surface of the same tone, e.g. `a frosted bar turning into plain off-white`.

## Text and fill levels

- Define four text levels by strength (primary, secondary, tertiary, quaternary) for main text, supporting text, inactive or placeholder text, and watermarks. Never place the weakest level on thin glass, e.g. `a tertiary placeholder in a search field`.
- Name a colour by its job and use it only for that job, e.g. `the separator token draws dividers only, never text or a background`.
- Define three background steps, one per level of nesting: the screen, a group on it, and an item inside the group, e.g. `a pale grey screen, white groups, and a pale grey field inside a group`.
- Separate nested surfaces by those background steps and by thin low-opacity dividers inset past the leading icon. Never outline every section or row with a heavy opaque border, e.g. `a settings group on a lighter surface with 1-wide faint dividers under the text column`.

## Dark mode

- Pick dark values by hand for each role. Never invert the light palette, e.g. `a white card becomes dark grey while the accent keeps its hue and gets slightly brighter`.
- Raise a surface in dark mode by making it lighter, because shadows do not show: screen, then group, then item, then sheet or popover, e.g. `OKLCH lightness 0, 23, 29 and 35 from back to front`. Draw a field inside a sheet one step darker than the sheet.
- Raise a vivid colour's OKLCH lightness by 1 to 8 points for dark mode and keep its hue within 5 degrees, e.g. `a green at L 73 becomes L 76`.
- Darken a picture that has a white background slightly in dark mode, e.g. `a product photo on white dimmed so it does not glow`.

## High contrast

- Give every custom colour four values: light, dark, light with increased contrast, and dark with increased contrast, e.g. `one status green stored as four values`.
- For increased contrast on light, lower a vivid icon or mark to about OKLCH lightness 52 to 59 so it passes 4.5:1 on white, and lower a text shade until it reaches 7:1, at about lightness 45 to 49 on white and slightly lower on a tint. On dark, raise it to 70 to 90, e.g. `an orange at L 75 stored as L 58 for light and L 79 for dark`.
- Keep small text at 4.5:1 or higher in the two normal values and 7:1 or higher in the two increased-contrast values, e.g. `a grey caption at 5:1 normally and 7:1 with increased contrast`.
