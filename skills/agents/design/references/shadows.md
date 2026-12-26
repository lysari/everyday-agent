# Shadows and Depth

Apply when adding or changing a shadow, a raised or pressed surface, an edge highlight, or depth in dark mode. `references/cards.md` decides which cards get a shadow.

Source: own. Apple for showing height in dark mode with a lighter surface and for the light around the edge of glass.

## Light

- Light the whole screen from straight above: give every shadow a downward offset and no sideways offset. Never spread a shadow evenly around an element, e.g. `a menu whose shadow is clear below and almost gone above`.
- Make the shadow say how high the element is: higher means further down, softer and wider. Give one kind of element the same height everywhere, e.g. `every menu in the product at the floating level`.

## Building a shadow

- Build a shadow from two layers: a small tight one where the element meets the surface, and a large soft one for the light it blocks. Never use one dark layer, e.g. `the raised level below, not a single 6 blur at 45%`.

| Level | Used for | Tight layer (down, blur, opacity) | Soft layer (down, blur, spread, opacity) |
|-------|----------|-----------------------------------|------------------------------------------|
| Rest | Field or small raised control | 1, 2, 6% | 2, 12, 0, 7% |
| Raised | Dragged item, floating button | 2, 4, 5% | 10, 28, -4, 13% |
| Floating | Menu, popover | 4, 8, 5% | 20, 48, -8, 20% |
| Modal | Dialog, sheet | 8, 16, 6% | 40, 88, -16, 30% |

- From the raised level up, pull the soft layer in with a negative spread of about a sixth of its blur, so it shows below the element and not beside it, e.g. `a 48 blur with a -8 spread`.
- Keep the soft layer's blur at two to three times its downward offset at these levels, e.g. `20 down with a 48 blur`.
- Leave clear space around the element for its shadow. Never let a container cut it off or let it darken a neighbouring card, e.g. `40 free below a floating panel`.

## Colour of a shadow

- Colour a neutral element's shadow with a very dark shade of the surface it falls on: OKLCH lightness 20 to 30, chroma 0.03 to 0.06, on the surface's hue. Never use pure black on a light surface, e.g. `a deep navy shadow at 13% on a pale blue-grey canvas`.
- Give a strongly coloured element a soft layer in its own hue, 5 to 15 lightness points darker, at 40% to 55% opacity with a negative spread of about a third of the blur, and keep the table's tight layer in the neutral shadow colour. Never put a grey or black soft layer under it, e.g. `a blue button over a neutral 2 down, 4 blur layer at 5% and a blue 12 down, 24 blur, -8 spread layer at 45%`.
- Use at most one coloured shadow on a screen, under the main action or the hero element, e.g. `a soft blue shadow under the main button while the cards keep neutral ones`.

## Raised and pressed surfaces

- Make a surface look physical with three parts together: a vertical gradient 4 to 12 lightness points lighter at the top, a 1-tall highlight inside the top edge, and the shadow below, e.g. `a blue key from L 64 to L 52 with white at 32% along its top edge`. Keep ordinary buttons and cards flat; a coloured statement card follows `references/color.md` → "Gradients" instead, with its darker stop at the top.
- Set the top highlight of a solid surface to white at 25% to 35% on a strong colour and 6% to 12% on a dark surface. Never draw it around all four sides, e.g. `white at 9% along the top of a dark panel`. This faint white light is not the coloured edge bar that `rules.md` bans under "Borders".
- Light the edge of glass around its whole shape, as `references/materials.md` → "Making glass" says, e.g. `a glass dialog bright at two opposite corners`.
- Show a pressed or sunken surface with the light reversed: an inner shadow at the top edge, a faint highlight at the bottom edge, and no outer shadow, e.g. `a 2 down, 5 blur inner shadow at 16% in a toggle's track`.

## Dark mode

- Show height in dark mode by making the surface lighter, as `references/materials.md` sets out, and add the faint top highlight. Never rely on a shadow alone, e.g. `a panel at L 26 on a canvas at L 15`.
- Raise a floating element's shadow to black at 50% to 60% in dark mode, only to separate it from content it covers, e.g. `a menu over a dark list`.

## Check

- Blur your view of the screen or shrink it to a quarter. When a shadow is the first thing you notice, halve its opacity, e.g. `the card's title stands out before its shadow does`.
