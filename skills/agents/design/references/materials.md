# Materials, Layers and Dark Mode

Apply when building a bar, sidebar, sheet, popover or other floating surface, using blur or translucency, or adding a dark or high-contrast theme.

Source: Apple. Own for every number in "Making glass" except the contrast ratios, for the lightness values in "Dark mode" and "High contrast", and for the 96% fill.

## Two layers

- Split every screen into a content layer and a control layer floating above it. Use translucent glass for the control layer only: bars, sidebars, floating buttons, menus, sheets. Never make cards, list rows or page backgrounds out of glass, e.g. `a glass tab bar over a list of solid rows`.
- Let content scroll under floating bars and reach every screen edge. Never end the content above the bar with a solid strip, e.g. `a photo grid visible through the tab bar`.
- Separate a bar from the content under it with a short blur and fade at the scroll edge, one per scrolling area, only while content is under it. Never use a decorative gradient or an opaque band there, e.g. `text blurring out as it slides below the toolbar`.
- Give a floating bar, sheet or popover a translucent blurred material with a faint edge hairline or a soft layered shadow. Never draw it as a flat opaque slab with a hard drop shadow, e.g. `a blurred header over a scrolling list with a faint bottom hairline`.
- Make a glass surface more opaque the larger it is and the more text it holds, e.g. `a nearly clear play button, a frosted toolbar and a mostly opaque sidebar`.
- Use clear glass only over photos and video, with a black layer at 35% opacity under it when the picture is bright, e.g. `clear playback controls over a dimmed snow scene`.
- Keep text and icons on glass in one neutral colour that turns dark on light content and light on dark content. Tint at most one element per bar, by filling its background, e.g. `a "Done" button with an accent fill beside grey glyphs`. A destructive menu item keeps the destructive colour on glass.
- Never put glass on glass. Give buttons, fields and row groups that sit on a glass surface a plain translucent fill with no blur of their own, e.g. `row groups in white at 60% on a light glass dialog and white at 6% on a dark one`. A menu that opens above a glass dialog is a new floating layer and keeps its own glass.
- When the user reduces transparency, make glass frostier: raise its fill to about 96%, keep the blur and stop bending the content, e.g. `a dialog that shows only a trace of the page behind it`.
- When the user increases contrast, make glass near white or near black with a 1-wide contrasting border, e.g. `a near-black menu with a light grey outline`.

## Making glass

Apple's kits draw this material in a native app: use the system's own glass there. The numbers below are for the web and custom drawing, where Apple gives none.

| Surface | Fill opacity, in the canvas colour | Blur | Saturation |
|---------|------------------------------------|------|------------|
| Menu, popover | 76% | 24 | 150% |
| Dialog, part-height sheet | 54% at the edge, 80% in the middle | 24 | 150% |
| Full-height sheet | 88% | 24 | 150% |

- Use glass only where real content sits or scrolls behind it, and give a surface over an empty page a solid fill. Never add a picture or a gradient behind glass to show it off, e.g. `a glass dialog over a list of orders, and a solid one over a blank sign-in page`.
- Draw the edge as light falling on a shape: a 1-wide highlight brightest at the top leading corner and the opposite corner and faint between them, inside a 1-wide dark line at low opacity. Never use an even white border, e.g. `white running from 95% to 32% and back in light mode and 46% to 6% in dark, with the dark line at 10% and 60%`.
- Bend the content behind only in the outer 20 to 30 of a large surface and keep the middle calm. Where the platform cannot bend it, keep the fill, blur and edge light, and check that this version looks finished too, e.g. `a list row curving at a dialog's rim and only a soft tone behind its text`.
- Fill the one main button on glass with the accent at 90% to 92% opacity, e.g. `a blue "Save" that lets a trace of the page through beside a grey "Cancel"`.
- Open glass by growing its blur together with its shape, and grow a menu out of the button that opened it. Never only fade it in, e.g. `a sort menu that expands from the sort button's edge`.
- Measure text on glass in the rendered picture against the lightest and the darkest content that can pass behind it: the text ratios in "High contrast", and 3:1 or higher for icons and control edges, e.g. `a grey caption checked over a dark avatar and over white`. When it fails, raise the fill's opacity. The track of an off switch follows `references/forms.md` → "Look" instead.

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
- Keep small text at 4.5:1 or higher in the normal light value, and at 7:1 or higher in the normal dark value and both increased-contrast values, e.g. `a grey caption at 5:1 on white and 7:1 on a dark card`.
- Keep a label on an accent fill and small text in a category colour at 4.5:1 or higher in the normal dark value, e.g. `a white "Save" on a blue button`.
