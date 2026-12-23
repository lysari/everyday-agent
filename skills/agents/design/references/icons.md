# Icons

Apply when choosing, styling or drawing icons.

- Give each object type one icon and use it wherever that type appears, at every size. Never draw a second icon for the same type, e.g. `the invoice icon in the sidebar, the tab and the detail header is one glyph at three sizes`.
- Give items that sit side by side and mean different things different icons. Never repeat one icon across sibling cards, tabs or rows that name different things, e.g. `an inbox count card and an outbox count card show an inbox tray and a paper plane, never one envelope on both`.
- Draw object icons and action icons in two separate styles, and never mix the styles inside one group, e.g. `filled folder and document icons in the tree, line edit and refresh icons in the action bar`.
- Show an object's state with a small badge on the icon's bottom-right corner and keep the base icon unchanged. Never swap in a different icon per state, e.g. `a server icon with a small green check when online and a small red cross when offline`.
- Draw a derived type as its base type's icon plus one modifier mark, never as an unrelated glyph, e.g. `a shared folder is the folder icon with a small person mark`.
- When the project has an object icon set, draw every new object icon in that set's style, on its grid, with its light direction and badge slot. Never add one from another set or style, e.g. `a new archive icon drawn on the set's 32 grid with the same top-lit shading, never one pasted from a different library`.
- When the project has an action icon set, take every new action icon from it or draw it at that set's stroke width and grid. Never treat a line-glyph action set as the project's object icon style, e.g. `a line-glyph library supplies the edit and filter icons, while folders and documents stay in the filled multi-colour object style`.
- Before drawing an icon, read `references/icon-examples.md` and match its construction for the kind you draw: base object, state badge, derived type or action, e.g. `a new "archived document" icon reuses the document base and adds the badge in the examples' slot`.
- When the project has no object icon style, draw object icons as filled, multi-colour glyphs built from simple geometric shapes, with a subtle shade over each fill and colours from the palette tokens, e.g. `a document as a blue page with a lighter folded corner, never a flat one-colour outline`.
- In that style, draw each icon as the outline shape of the object it names. Never draw a filled rounded square or circle with a symbol cut out of it or laid on top, e.g. `a table as a grid sheet, a user as a head over shoulders, never a blue rounded square with two white bars`.
- In that style, fill the object's parts as separate shapes in at least two tints of its colour, or in a second colour. Never use one fill with white symbol marks on it, e.g. `a table with a darker header row above lighter cells, a query as a front sheet over an offset back sheet of another colour`.
- When the project has no icon style, draw action icons as thin, single-colour line glyphs, e.g. `an edit action as a one-colour line pencil, never a filled multi-colour pencil`.
