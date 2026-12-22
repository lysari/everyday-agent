# Cards

Apply these rules whenever building or changing a card, tile, card row, or card grid. Pick every card colour and gradient with `references/color.md`.

## Choosing the surface

Give each card one surface from this table, by what it holds.

| Card holds | Surface | Text |
|------------|---------|------|
| A product shot, screen, chart, or icon with copy | Pure white (the raised surface in dark mode) | Primary and secondary neutrals |
| One statement or large fact, with no picture | Two-stop category gradient | Large semibold white |
| A cut-out picture and name in a short row of promoted items | Two flat bands of one hue (see "Horizon card") | Near-black on the light band |
| A cut-out picture and name in an ordinary catalogue or results grid | Pure white | Primary and secondary neutrals |
| Text or numbers only, such as a metric or a summary tile | Pure white (the raised surface in dark mode) | Primary and secondary neutrals |
| One glowing object or live reading | Black or the category's deep shade | White and translucent white |
| A person or place | Edge-to-edge photo | Caption outside the card |

- Make plain surfaces the majority of a card row that explains features, and use at most two gradient cards in it. Never colour every card there, e.g. `a row of six cards with five white tiles and one violet statement card`.
- Separate a card from the canvas by tone and never by a border: white cards on an off-white or tinted canvas, off-white cards on a white canvas, e.g. `a section on pale grey with white cards followed by a section on white with pale grey cards`.
- Leave a card that only shows content without a shadow. Give a card that is one large link a single soft shadow at rest, so it reads as something to press, e.g. `a store card with a 12 blur at 8% opacity beside flat feature tiles`.
- On hover or keyboard focus, lift a link card with a slightly deeper shadow and at most a 1% scale over 300ms ease-out. Never move it, change its colour or scale it more, e.g. `the shadow going from 8% to 16% opacity while the card grows to 1.01`.
- On press, squash a card or a full-width row by 1% to 2% only, instead of the stronger button squash in `references/motion.md`, e.g. `a card pressing to 1.01 wide by 0.985 tall`.
- Give each card one subject. Never put a second picture, badge row or button group beside it, e.g. `one device shot centred with empty space on all sides`.

## Horizon card

- Split the card into two flat bands of one hue with a hard horizontal edge: a pale band on top (OKLCH lightness 80 to 90, chroma 0.05 to 0.08) and a stronger band below (lightness 50 to 75, chroma 0.08 to 0.15). Never blur the edge or blend the bands, e.g. `pale lilac over violet with a sharp line between them`.
- Place the edge between 45% and 85% of the card's height, and stand the cut-out picture across it so the picture overlaps both bands, e.g. `a bottle in front of the line, with its base on the lower band`.
- Keep all text on the pale band in near-black, and give each card in the row a different hue at the same strength, e.g. `pink, blue, violet and green cards whose pale bands look equally light`.

## Size and spacing

- Give every card in a row the same height and corner radius, and make a wide card exactly two columns plus the gap between them, e.g. `372-wide tiles with a 20 gap and a 764-wide tile in the same row`.
- Keep the gap between cards smaller than the padding inside them, e.g. `a 20 gap between cards with 32 padding inside`.
- Centre an object with clear space around it, or let it run off the bottom edge and be clipped by the card. Never let it stop just short of an edge, e.g. `a tall screen mock-up that bleeds off the card's bottom edge`.
- In a scrolling card row, line the first card up with the page's content edge and let the last visible card be cut by the viewport edge, with previous and next buttons as well, e.g. `three full cards and a slice of the fourth`.

## Text

- Order a white product or item card as picture, options, status word, name, one-line summary, price, then actions, and line each of these up across the row, e.g. `every price in the row on one line even when a summary wraps`. In a horizon card, put the text first and the picture below it.
- When text or a logo must sit on a photo, darken only the part behind it with a soft fade to transparent. Never dim the whole photo, e.g. `black at 50% in the bottom-left corner fading out by a third of the height`.
- Mark a card that is one large link with one small round arrow button in its bottom-right corner. Never add a separate text link and a filled button to it, e.g. `a 36 circle with an arrow, grey on a white card and white on a coloured card`.
- Put the explanation of a picture card below the card on the canvas, inset slightly from the card's edge. Never lay a paragraph over the picture, e.g. `a caption 28 under the tile and 16 in from its left edge`.
- Put the text inside the card when it has only an icon and copy: icon at the top left, a clear gap, then the copy, all on one left edge. When cards carry links, align the links to the bottom of the row, e.g. `three cards of unequal copy whose links share one baseline`.
- Write a statement card as one left-aligned sentence, two to three times the caption size, with the line height close to the font size, and leave free space on the right of a wide card, e.g. `a 40 semibold sentence on a 44 line height ending well before the card's right edge`.
