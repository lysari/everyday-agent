# Cards

Apply when building or changing a card, tile, card row or card grid. Pick every card colour and gradient with `references/color.md`.

Source: own. Apple's products for the pass and ticket cards.

## Choosing the surface

Give each card one surface, by what it holds.

| Card holds | Surface | Text |
|------------|---------|------|
| A product shot, screen, chart, or icon with copy | Pure white (the raised surface in dark mode) | Primary and secondary neutrals |
| One statement or large fact, no picture | Two-stop category gradient | Large semibold white |
| A cut-out picture and name in a short row of promoted items | Two flat bands of one hue (see "Horizon card") | Near-black on the light band |
| A cut-out picture and name in an ordinary catalogue or results grid | Pure white | Primary and secondary neutrals |
| Text or numbers only, such as a metric or summary tile | Pure white (the raised surface in dark mode) | Primary and secondary neutrals |
| One vivid object or live reading | Black or the category's deep shade | White and translucent white |
| A person or place | Edge-to-edge photo | Caption outside the card |

- Make plain surfaces the majority of a feature card row, with at most two gradient cards. Never colour every card, e.g. `six cards: five white tiles and one violet statement card`.
- Separate a card from the canvas by tone, never by a border: white cards on an off-white or tinted canvas, off-white cards on a white canvas, e.g. `white cards on a pale grey section, then pale grey cards on a white section`.
- Give a card that only shows content no shadow, and a card that is one large link a single soft shadow at rest, so it reads as pressable, e.g. `a store card with a 12 blur at 8% opacity beside flat feature tiles`.
- On hover or keyboard focus, lift a link card with a slightly deeper shadow and at most a 1% scale over 300ms ease-out. Never move it, recolour it or scale it more, e.g. `the shadow going from 8% to 16% opacity while the card grows to 1.01`.
- On press, squash a card or full-width row by 1% to 2% only, not the stronger button squash in `references/motion.md`, e.g. `a card pressing to 1.01 wide by 0.985 tall`.
- Colour a whole card only when the colour identifies the thing or shows its state, as one flat colour or one gentle gradient of a single hue. Every other card keeps the plain surface from the table, the screen's hero metric included. Never build a card surface from blurred pools of colour, e.g. `a forecast tile in the blue of a clear sky beside plain white tiles for steps and sleep`.
- Make a pass, ticket, ID or membership card recognisable at a glance with the brand's own colour, its logo or icon, or one full picture of what it is for, and keep only the details people need quickly on its front. Check its text against the colour or picture behind it. Never add grain, contour lines, waves, glows or an abstract pattern to any card, e.g. `a transit pass in the operator's blue, or an exhibition ticket filled by one of its paintings`.
- Emphasise a featured card with type scale and whitespace. Never nest a bordered card inside a coloured card or combine coloured borders, glows and oversized accent pills on one card, e.g. `a hero metric tile with a plain surface, a large tabular count and a small chevron`.
- Inset a status pill, tag or badge inside the card's padding, never flush against a rounded corner, and frame an avatar or picture on a dark or rich surface with a translucent tonal rim, never a stark white border, e.g. `an inset frosted status pill and a translucent-rimmed portrait on a dark pass`.
- Leave text-only link lists and short multi-column summaries on the page canvas, separated by whitespace or one hairline. Never give each plain text column its own card, e.g. `three editorial columns split by 1-wide hairlines, never six bordered cards of links`.
- Give each card one subject. Never put a second picture, badge row or button group beside it, e.g. `one device shot centred with empty space on all sides`.

## Horizon card

- Split the card into two flat bands of one hue with a hard horizontal edge: a pale band (OKLCH lightness 80 to 90, chroma 0.05 to 0.08) over a stronger band (lightness 50 to 75, chroma 0.08 to 0.15). Never blur the edge or blend the bands, e.g. `pale lilac over violet with a sharp line between them`.
- Place the edge at 45% to 85% of the card's height and stand the cut-out picture across it, overlapping both bands, e.g. `a bottle in front of the line with its base on the lower band`.
- Keep all text on the pale band in near-black, and give each card in the row a different hue at the same strength, e.g. `pink, blue, violet and green cards whose pale bands look equally light`.

## Size and spacing

- Give every card in a row the same height and corner radius, and make a wide card exactly two columns plus the gap, e.g. `372-wide tiles with a 20 gap and a 764-wide tile in the same row`.
- Keep the gap between cards smaller than the padding inside them, e.g. `a 20 gap with 32 padding`.
- Centre an object with clear space around it, or let it run off the bottom edge and be clipped. Never let it stop just short of an edge, e.g. `a tall screen mock-up that bleeds off the card's bottom edge`.
- When a decorative mark runs off a card's corner, push it past both edges by the same amount, about a third of its size, at 8% to 15% opacity behind the text. Never let the two edges cut it by different amounts, e.g. `a 120 mark set 40 past the top edge and 40 past the right edge at 11% opacity`.
- In a scrolling card row, line the first card up with the page's content edge, let the viewport edge cut the last visible card, and add previous and next buttons, e.g. `three full cards and a slice of the fourth`.

## Text

- Order a white product or item card as picture, options, status word, name, one-line summary, price, then actions, each lined up across the row, e.g. `every price on one line even when a summary wraps`. In a horizon card, put the text first and the picture below.
- When text or a logo sits on a photo, darken only the part behind it with a soft fade to transparent. Never dim the whole photo, e.g. `black at 50% in the bottom-left corner fading out by a third of the height`.
- Mark a card that is one large link with one small round arrow button in its bottom-right corner. Never add a separate text link and a filled button, e.g. `a 36 circle with an arrow, grey on a white card and white on a coloured card`.
- Put a picture card's explanation below the card on the canvas, inset slightly from the card's edge. Never lay a paragraph over the picture, e.g. `a caption 28 under the tile and 16 in from its left edge`.
- In a card with only an icon and copy, put the icon at the top left, a clear gap, then the copy, all on one left edge. Align links to the bottom of the row, e.g. `three cards of unequal copy whose links share one baseline`.
- Write a statement card as one left-aligned sentence, two to three times the caption size, with line height close to the font size, and leave free space on the right of a wide card, e.g. `a 40 semibold sentence on a 44 line height ending well before the right edge`.
