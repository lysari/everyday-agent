# Design

Build UI that looks as if one careful designer and developer made every screen: reuse the components and design values the project already has, keep spacing, color, and type consistent, and make every screen usable by keyboard and screen reader.

For reference images, icons, or motion, also read `references/reference-images.md`, `references/icons.md`, or `references/motion.md`.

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
- Build gradients as subtle, low-contrast multi-stop vertical transitions that simulate delicate surface lighting; never apply harsh multi-hue, steep diagonal, or high-contrast linear gradients across UI surfaces, e.g. `a card surface with a 2% vertical luminance gradient from top to bottom, never a 45-degree neon purple-to-orange gradient`.
- Structure colors into a cohesive semantic palette with balanced light and dark mode appearance tokens and accessible contrast ratios; never apply arbitrary, uncalibrated high-saturation hex values directly to components, e.g. `a secondary label token defined with light and dark mode variants, never a raw #ff0000 hardcoded on a notice item`.
