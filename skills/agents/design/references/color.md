# Colour and Gradients

Apply when picking a colour, building a palette, or drawing a gradient, glow or tinted surface.

Source: own for every shade table, OKLCH number, mixing recipe, section tint and gradient. Apple for one meaning per colour, the 4.5:1 minimum, the accent taken from the brand, and neutral bar labels on a colourful screen.

`L`, `C` and `H` are OKLCH lightness (0 to 100), chroma and hue angle. Pick and compare colours in OKLCH, then store the result in the format the project's styling rules name, e.g. `a shade picked at L 55 and saved as hex in the palette file`.

## Picking a palette

- Start from the neutrals: a near-black for primary text, a mid grey for secondary text, an off-white canvas and pure white for cards. Never start from the accent or use pure black for text on a light surface, e.g. `text at L 23, secondary text at L 54, canvas at L 97, cards at L 100`.
- Give each category colour the shades below, one job each. Never use one shade for two jobs, e.g. `the vivid shade fills a chart bar and the text shade writes the category name beside it`.

| Shade | Job | L | C |
|-------|-----|---|---|
| Vivid | Icons, chart marks, rings, large art | 55 to 75 | 0.13 to 0.26 |
| Text | Coloured words, and a small badge's fill under white text | 50 to 59 | 0.09 to 0.24 |
| Band | Lower band of a horizon card | 50 to 75 | 0.08 to 0.15 |
| Pale | Upper band of a horizon card, under near-black text | 80 to 90 | 0.05 to 0.08 |
| Tint | Section canvas or quiet fill | 95 to 99 | 0.01 to 0.035 |
| Deep | Dark surface behind a vivid shape | 18 to 25 | 0.06 to 0.09 |

- Treat each chroma range as a target. When a hue cannot reach the low end at that lightness, use the highest chroma the screen can show. Never change the hue or lightness to reach the number, e.g. `a deep teal at L 22 stops at C 0.037, while a deep violet reaches 0.09`.
- Make the text shade by lowering the vivid shade's lightness and keeping its hue within 20 degrees. Never darken it with black or grey, e.g. `a vivid green at L 75 becomes a text green at L 55 on the same hue`.
- Match the shades of different categories by how strong they look, not by equal numbers. Give a light hue such as yellow or green a much darker text shade than its vivid shade, e.g. `green drops 20 points of lightness for text, while violet needs almost none`.
- Check the text shade and the secondary grey against the tint they sit on, at 4.5:1 or higher for body text. Never check against white alone, e.g. `a red that reads 4.7:1 on white drops to 4.4:1 on its own tint, so darken it one more step`.
- Never write text in the vivid shade or put small white text on it, e.g. `a vivid teal icon beside a teal label in the text shade`.
- Space category hues at least 18 degrees apart and give each category one hue on every screen, e.g. `the billing hue is the same in the navigation icon, the chart and the section tint`.
- Show a total in neutral text or a neutral mark. Never give it the colour of one of its parts, e.g. `a near-black total above blue, orange and green parts`.
- Give the accent three shades of one hue: a fill that carries white text, a slightly darker one for links on light surfaces, and a lighter one for links on dark surfaces, each at 4.5:1 or higher. Never reuse the light-surface link shade on black, e.g. `a link blue that reads 5.6:1 on white and only 3.8:1 on black gets a brighter blue there`.
- Take the accent from the project's own brand colour when the screens are mostly neutral, and adjust its lightness until its fill carries white text at 4.5:1, e.g. `a clinic's green on its main button and switches`. When the project has no brand colour, keep its existing accent and name that choice in the report. Never pick a default blue without saying so.
- On a screen with a colourful background, keep the labels and icons in bars neutral, e.g. `near-black toolbar icons over a photo feed`.
- Keep links and main actions in the one accent colour inside every tinted section. Never recolour them to the section's hue, e.g. `a blue link stays blue inside a pink section`.
- In a tinted section, use the category hue only on a key phrase, icons, chart marks and the selected navigation item, and keep headings and body text neutral, e.g. `one coloured phrase inside a near-black intro paragraph under a near-black heading`.

## Mixing colours

- Pick one harmony for the whole product. Never combine three strong hues of equal weight, e.g. `indigo as the main hue with one small amber dot`.

| Harmony | Hues | Feels |
|---------|------|-------|
| Single hue | One hue, changed only in lightness and chroma | Calm, serious |
| Neighbours | Two or three hues within 60 degrees | Soft, natural |
| Opposite accent | One main hue and one accent 150 to 210 degrees away | Lively, focused |

- Share the area unequally: about 80% neutrals, 10% to 17% pale and strong shades of the main hue, and at most 3% to 5% of the opposite accent, e.g. `an off-white screen, one blue button and progress bar, and one orange badge`. Category colours in charts and icons sit outside this share.
- Mix a trace of the main hue into every neutral: chroma 0.003 to 0.01 in canvas and cards, and 0.015 to 0.03 in text and dark surfaces. Never pair a coloured palette with pure grey, e.g. `a green product with a canvas at L 96.5, C 0.008 on the green hue`.
- When two strong colours touch, keep one strong and either halve the other's chroma or move its lightness 25 points away, e.g. `pale mint behind a strong teal shape, not lime behind teal`.
- Check the palette in greyscale and move neighbouring colours that merge at least 12 lightness points apart, e.g. `a red and a green that both turn mid grey become a dark red and a light green`.

## Mixing one colour into ten shades

- Build each scale from these steps, with the strongest shade at step 6. Never make shades by adding white or black, which turns light steps chalky and dark steps muddy, e.g. `an orange whose light shades turn peach and dark shades turn rust`.

| Step | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|------|---|---|---|---|---|---|---|---|---|----|
| L | 98 | 95 | 90 | 82 | 73 | 63 | 54 | 45 | 36 | 26 |
| Share of the peak chroma | 8% | 17% | 42% | 70% | 92% | 100% | 96% | 82% | 64% | 45% |

- Drift the hue along the scale by 8 to 20 degrees in total on each side: light steps towards the hue's naturally lighter neighbour, dark steps towards its darker one, e.g. `blue leans to cyan when light and to violet when dark, orange to yellow and to red, green to yellow-green and to teal, plum to pink and to violet`.
- Lower the chroma until the colour fits the screen's range, keeping lightness and hue. Never let the browser or tool clip it, e.g. `a light blue at L 82 that only fits at C 0.10`.
- Take white-text fills from step 7 or darker and check each one, e.g. `white on step 7 reads 4.7:1 for green and 5.6:1 for plum`. Where a step and the shades table differ, the table wins for that job.

## Section tints

- Fade the canvas over the section's header only: hold the base colour for the top half, reach the full tint at the header's bottom edge, then keep a flat tint behind the cards. Never stretch the fade behind the card row, e.g. `a header fading from white at 50% to the tint at 100%, then a flat tint under the cards`.
- Colour a section that carries a category mood with the tint shade only, so white borderless cards stand out by contrast. Never flood a section with a saturated colour, e.g. `a pale blush section behind pure white tiles, never a bright pink background`.

## Gradients

- Shade a neutral UI surface with a subtle, low-contrast vertical gradient that reads as surface lighting. Never use a harsh multi-hue, steep diagonal or high-contrast gradient there, e.g. `a card with a 2% top-to-bottom lightness change, never a 45-degree purple-to-orange blend`.
- Pick the tints of one surface blend from a narrow arc of neighbouring hues, and tint its subtle borders with its own hue at low opacity. Never pair opposing hues in one blend, e.g. `a forecast tile running from deep blue to mid blue, never yellow-to-blue crossing grey`.
- Draw a coloured statement card as a two-stop linear gradient along one axis, darker at the top and lighter at the bottom. Never tilt it or add a third hue, e.g. `a deep blue at the top edge easing to a sky blue at the bottom`. A raised button or key runs the other way, lighter at the top, as `references/shadows.md` → "Raised and pressed surfaces" says.
- Start the darker stop from the category's text shade or deeper, raise lightness by 5 to 25 points, and turn the hue 0 to 35 degrees towards its naturally lighter neighbour, e.g. `blue turns towards cyan, red-orange towards amber, plum towards rose, and green only gets lighter`.
- Sample the gradient at its middle. When the middle has clearly lower chroma than both ends, bring the hues closer or add a middle stop on the hue path between them. Never ship a blend with a grey middle, e.g. `an orange-to-blue blend that turns grey at 50% is replaced by orange-to-amber`.
- Measure white text on a gradient against the lightest colour behind it, not the darkest or the average: 3:1 or higher for large bold text and 4.5:1 or higher for smaller text. When it fails, move the text towards the darker end or darken the light stop, e.g. `a statement that ends at 80% of the card's height is checked against the colour at 80%`.
- Join two distant hues through the colours between them: calculate four to six stops along the hue wheel and store each one. Never blend two far-apart colours straight across, e.g. `orange to violet through coral and magenta, not orange to blue through grey`.
- Deepen a gradient with a darker shade of its own hue, turned 10 to 20 degrees towards the hue's darker neighbour. Never run it to black, e.g. `a sky blue ending in deep indigo-blue`.
- Paint soft pools of colour only in artwork, such as a cover picture or a welcome screen's backdrop, never on a card or behind data. Use one mid-tone base under two or three large round pools: a lighter pool near the top and a neighbouring hue near the opposite corner, all within 60 degrees. Fade each pool in three stops of one colour at about 95%, 45% and 0% opacity, e.g. `a blue base with a pale sky pool at the top left and a violet pool at the bottom right`.
- Ease a fade over a picture with eight or more stops that thin out slowly at the end. Never use a straight two-stop fade, which leaves a visible edge, e.g. `opacity shares of 100, 74, 54, 38, 28, 19, 13, 8, 4, 2 and 0% at 0, 19, 34, 47, 57, 65, 73, 80, 86, 91 and 100% of the length`.
- Fade a colour to the same colour at 0% opacity, never to plain transparent, which some tools treat as clear black, e.g. `white at 100% to white at 0%`.
- Build a glow only in artwork, on a deep surface, as an enlarged, blurred, darker copy of the shape in front of it, in the same hue. Never use a white or differently coloured halo, e.g. `a vivid red badge over a larger blurred dark red copy of its outline on a deep red surface`.
- On a deep surface, write primary text in white and secondary text and gridlines in translucent white. Never use the light theme's grey there, e.g. `a white value with its unit and axis labels in white at 60%`.
