# Everyday Design

Build UI that looks and behaves as if one careful designer and developer made every screen: reuse the components and design values the project already has, keep spacing, colour, and type consistent, and make every screen clear, forgiving, and usable by keyboard and screen reader.

## Design tokens
- Make design tokens only for colours, font families and easing curves, each in the file the project's styling framework rules name, e.g. colours in the palette file and font families in the fonts file. Never create a token for a size, spacing, gap, padding, radius, font size, font weight, line height, letter spacing, border width, shadow or duration, e.g. `gap: 28` on the list, never a `space-lg = 28` token.
- Write every size, spacing, radius, type value, border width, shadow and duration on the element that shows it, and change it at a breakpoint inside that element's rule, e.g. a page heading writes `font-size: 18`, never reads an app-wide `heading-size` token.
- Write a shadow's colours from colour tokens, e.g. a card's two-layer shadow written on the card with each colour read from the palette.
- Read every colour, font family and easing curve from its token in every component. Never write a colour literal inside a component, e.g. a heading reads `text`, never `#222222`.
- Read a design token directly in every component and feature. Never declare a component or feature token whose whole value is one other token, e.g. a panel edge reads `border`, never a `panel-edge` token set to `border`.

## Layout and scrolling
- Stretch a full-screen application layout across the full viewport width and height; never cap the outer shell at a fixed maximum width that leaves empty margins on wider monitors.
- Lock the outer application shell to the viewport height on desktop and make the content pane and sidebar navigation list each scroll on their own; never let the whole page scroll the header or sidebar off-screen.
- Place subsection or directory navigation in a layout-level secondary sidebar or split pane within the window shell; never embed a navigation rail or column inside the scrollable content panel, e.g. a desktop shell with a secondary sidebar beside the content pane, never a sidebar inside the page body.
- Never position content below application headers or toolbars with a hardcoded offset or fixed position; let the parent layout give the main panel the remaining space, e.g. a column layout where the main panel fills the height left under the header, never an `86` offset from the top.
- Wrap data tables and multi-column grids in a full-width container that scrolls horizontally; never let a table wider than the viewport scroll the whole page or clip its columns.
- When creating a screen within an existing project or module, inherit the sibling views' layout container hierarchy and design structure; never invent detached wrapper markup or custom positioning that conflicts with the module's layout system.

## Navigation and controls
- Never squeeze a horizontal tab strip or segmented control into a narrow column or sidebar where tab labels cannot fit without clipping or overlapping; use a vertical navigation list, a dropdown selector, or horizontally scrollable pills instead, e.g. a vertical list of category links in a narrow sidebar, never five horizontal tab buttons stretched across a 240-wide column.
- Never wrap a toolbar, header bar, or breadcrumb row of individual pill buttons or badges inside an enclosing pill-shaped container or bordered box; keep the container transparent and let the individual control pills define the interactive surfaces, e.g. a row of pill buttons on a transparent header strip, never an outer pill box enclosing pill buttons.

## Corner radius
- Set the corner radius of an inner element nested inside a rounded container with padding to the outer radius minus the padding (`inner_radius = outer_radius - padding`). Never give the inner element the same radius as the outer container or an uncalculated radius, e.g. an inner element with padding `8` inside a container of radius `24` uses radius `16`, never `24`.
- Set the inner corner radius to `0` when the padding is greater than or equal to the outer radius, e.g. an inner element with padding `16` inside a container of radius `12` uses radius `0`.

## Borders
- Give a card, panel, callout, alert or list item either no border or one border of the same width and colour on all four sides. Never mark it with a coloured bar along one edge, drawn as a one-side border, an extra layer or an inset shadow, e.g. `a warning callout with a tinted background and a warning icon, never a 4-wide coloured left border curving around its rounded corners`.

## Apple design craftsmanship
- Research Apple Human Interface Guidelines and Apple design system conventions for the component or layout pattern before designing or styling UI; never construct UI elements without researching Apple design standards first, e.g. `research Apple modal sheet and navigation bar specifications before creating a dialog view`.
- Build neutral UI surface gradients as subtle, low-contrast multi-stop vertical transitions that simulate delicate surface lighting; never apply harsh multi-hue, steep diagonal, or high-contrast linear gradients across UI surfaces, e.g. `a card surface with a 2% vertical luminance gradient from top to bottom, never a 45-degree neon purple-to-orange gradient`.
- Build featured or priority gradient art cards from two or three oversized off-center radial light blooms in analogous hues, layered with a subtle monochrome micro-grain texture (2% to 6% opacity) and a delicate top-edge specular rim highlight while keeping foreground text at accessible contrast; never use a flat two-stop diagonal multi-hue gradient or place bright blooms behind low-contrast text, e.g. `a priority tile with analogous cobalt, sky, and indigo radial blooms, 4% grain, and crisp white type, never a flat 135-degree yellow-to-green linear wash`.
- Give a featured card emphasis through bold typographic scale, generous whitespace, or a single crafted surface; never stack a bordered inner card inside a coloured outer card or combine coloured borders, coloured glows, and oversized accent pills on the same card, e.g. `a hero metric tile with a single clean surface, a large tabular count, and a subtle disclosure chevron, never a white bordered box nested inside a blue-bordered glowing card`.
- Structure colors into a cohesive semantic palette with balanced light and dark mode appearance tokens and accessible contrast ratios; never apply arbitrary, uncalibrated high-saturation hex values directly to components, e.g. `a secondary label token defined with light and dark mode variants, never a raw #ff0000 hardcoded on a notice item`.
- Establish visual hierarchy with at least three distinct typographic levels (title, primary body, and secondary metadata) using weight, size, and semantic label colour, and render aligned metrics, counts, and timestamps in tabular lining figures; never give headings, body text, and metadata the same visual weight or wrap every field in its own bordered box, e.g. `a list row with a medium-weight primary title, a muted secondary subtitle, and tabular right-aligned amounts, never three equal-weight lines inside separate bordered cards`.
- Tighten letter-spacing slightly on large display headings and hero numerals while keeping body text at neutral tracking, and use Regular, Medium, Semibold, and Bold weights for functional UI text; never set functional UI labels or body copy in ultra-thin or hairline weights or stretch large headings with wide tracking, e.g. `a 36 display numeral with tight negative tracking and 14 Regular body copy, never 14 Thin body text`.
- Separate major page or dashboard sections with generous vertical breathing room or alternating canvas tones and anchor each card's primary focal element (hero numeral, icon, or title) cleanly to its optical grid; never cram stacked cards edge-to-edge with uniform small gaps or float orphan widgets in mostly empty side columns, e.g. `full-width sections alternating between light canvas and pure surface with generous section padding, never a narrow right column holding one small callout over 80% empty space`.
- Reserve the primary accent colour for the single main action or active selection in a view, and keep surrounding chrome, toolbars, and secondary actions on neutral surfaces; never paint multiple competing buttons, headers, or badges in saturated accent colours on the same screen, e.g. `one filled primary submit button beside neutral ghost or subtle-fill secondary actions, never three brightly coloured buttons in one toolbar`.
- Keep secondary item actions hidden behind hover, focus, selection, or an overflow menu until the user targets the item; never repeat a full row of edit, duplicate, share, and delete buttons on every idle list or table row, e.g. `row action icons that appear on pointer hover or keyboard focus alongside a single overflow menu, never five permanently visible buttons on every row`.
- Separate nested surfaces using stepped semantic background luminance (canvas, grouped surface, elevated sheet or popover) and thin low-opacity hairline dividers inset past leading icons; never outline every stacked section or list row with heavy opaque borders, e.g. `a grouped settings list on a slightly lighter surface with 1-wide low-opacity dividers inset under the text column, never thick dark boxes around every row`.
- Give floating toolbars, navigation bars, sheets, and popovers a translucent blurred material over scrolling content with a subtle edge hairline or soft layered shadow; never render floating chrome as a flat opaque slab with a harsh drop shadow, e.g. `a translucent blurred header bar over a scrolling list with a faint bottom hairline, never a solid opaque bar casting a heavy black shadow`.
- Keep spacing inside a related group noticeably tighter than the gap separating distinct groups, and align icons, labels, and trailing controls to a shared optical baseline; never space unrelated sections and sibling fields with identical uniform gaps, e.g. `a label and its input separated by 6 with 24 between form sections, never 12 between every element regardless of grouping`.
- Size every clickable or tappable control to a comfortable hit target (at least 32 on desktop pointers and 44 on touch surfaces) and define distinct rest, hover, active, disabled, and keyboard focus states; never ship tiny icon-only buttons without hit padding or interactive controls that show no visual response on hover, press, or keyboard focus, e.g. `a 16 icon inside a 32 hit area with a subtle surface tint on hover and a clear focus ring, never a bare 16 glyph with no hover or focus feedback`.
- Read `references/icons.md` before placing, styling, or drawing any icon in a screen or card; never wrap an outline glyph inside a tinted rounded square or circle as an object icon, e.g. `a filled two-tint document icon with a bottom-right badge, never an outline page inside a rounded square`.

## Accessibility and feedback
- Pair every status colour with a visible text label, distinct icon, or shape; never rely on colour alone to distinguish states, e.g. `an overdue badge showing both a warning icon or "Overdue" label and the error colour, never a bare red dot with no text or shape cue`.
- Make every interactive control, menu, popover, and dialog operable by keyboard (`Tab`, `Enter`, `Space`, and `Escape` to dismiss), and return focus to the control that opened an overlay when it closes; never trap keyboard users or drop focus back to the document root after closing a dialog or popover, e.g. `pressing Escape closes a display-options popover and restores keyboard focus to the trigger button, never leaving focus lost`.
- Make destructive or irreversible actions forgiving by providing an immediate undo path or requiring explicit confirmation that names the item and consequence, and preserve the user's typed input with inline error recovery beside the offending field on failed submissions; never permanently delete user work on a single misclick or clear a form on validation error, e.g. `deleting a row offers an undo banner or a confirmation dialog naming the item, and a rejected form keeps every field value with the error message beside the invalid field`.

## References

Read the file for the topic at hand before building or changing UI that touches it.

| Topic | File |
|-------|------|
| Building UI from a reference image | `references/reference-images.md` |
| Choosing, styling, or drawing icons | `references/icons.md` |
| Drawing icons: worked object, state-badge, derived-type and action icon examples | `references/icon-examples.md` |
| Adding or changing animations, transitions, or motion | `references/motion.md` |

## Changing these rules

Before adding or changing a rule here, read and follow `workflows/update.md`.
