# Platforms

Apply when building or changing an app screen, and pick the row for the device it runs on. An app on several devices follows each row on that device. Sizes are in the platform's own logical units.

Source: Apple.

## Sizes by device

| Device | Default text | Smallest text | Control target | Smallest control | Seen from |
|--------|--------------|---------------|----------------|------------------|-----------|
| Phone | 17 | 11 | 44 | 28 | 30 to 60 cm |
| Tablet | 17 | 11 | 44 | 28 | up to 90 cm |
| Desktop app | 13 | 10 | 28 | 20 | desk distance |
| Watch | 16 | 12 | 44 | 28 | up to 30 cm |
| TV | 29 | 23 | 66 | 56 | 2.5 m or more |
| Headset | 17 | 12 | 60 | 28 | varies |

- Build to the default columns. Use the smallest columns only for a rare, non-essential item, e.g. `a legal footnote at 11 on a phone, never a button label`.
- Leave about 12 of clear space around a control with a visible shape and about 24 around one without, e.g. `two filled buttons 12 apart, two bare glyphs 24 apart`.
- Let the user's system text size change every text size, and reflow the layout when it grows: stack side-by-side items, let rows grow taller, and wrap instead of cutting off. Never fix the height of a container that holds text, e.g. `a label and value side by side that stack at the largest sizes`.

## Text styles

Use these roles for app screens instead of inventing sizes. Values are size on line height.

| Role | Phone and tablet | Desktop app | Watch | TV |
|------|------------------|-------------|-------|----|
| Large title | 34 on 41 | 26 on 32 | 36 on 38.5 | 76 on 96 |
| Title | 28 on 34 | 22 on 26 | 28 on 30.5 | 57 on 66 |
| Section title | 22 on 28 | 17 on 22 | 19 on 21.5 | 48 on 56 |
| Headline (semibold or bolder) | 17 on 22 | 13 on 16 | 16 on 18.5 | 38 on 46 |
| Body | 17 on 22 | 13 on 16 | 16 on 18.5 | 29 on 36 |
| Secondary line | 15 on 20 | 11 on 14 | 14 on 16.5 | 25 on 32 |
| Caption | 12 on 16 | 10 on 13 | 12 on 14.5 | 23 on 30 |

- Separate a headline from body text by weight at the same size, e.g. `a 17 semibold row title over a 15 regular detail`.

## Every device

- Choose the layout from the space the window has, never from the device name or orientation, e.g. `a tablet window dragged narrow shows the phone layout`.
- Keep every feature available at every width, moving what does not fit into an overflow menu, e.g. `three toolbar actions on a wide window become one action and a "More" menu`.
- Follow the system's light or dark setting on a device that has one, and use the dark values on a watch. Never add a second appearance switch inside the app, e.g. `no "Dark theme" toggle in an app on a system that has one`.

## Phone

- Put the most used actions in the middle or bottom of the screen, within thumb reach, and support a swipe back and swipes on list rows, e.g. `"New message" at the bottom edge instead of the top corner`. Keep an action that changes one item inside that item's card or row, e.g. `"Reschedule" in the appointment's card`. Put the one main action for the whole screen at the trailing end of the toolbar: the top toolbar when the screen has a tab bar, and the bottom one when it has none. Never float it as a separate button above a tab bar, e.g. `"Add data" at the top right of a readings screen with tabs`.
- Show few controls at once and keep secondary details one tap away, e.g. `one main action with the rest in a "More" menu`.
- Start a top-level screen with a large title that shrinks into the bar as the content scrolls, e.g. `a 34 title becoming a 17 bar title`.

## Tablet

- Use the width for content and side-by-side panes. Never stretch a phone layout or cover the whole screen for a small task, e.g. `a list beside its detail, and a centred sheet for a short form`.
- Support touch, pointer and keyboard on the same screen, e.g. `a row that can be tapped, hovered, right-clicked and reached with arrow keys`.

## Desktop app

- Show more content in fewer levels, let people resize panes and columns, and remember their choice, e.g. `three panes at once instead of three screens in a row`.
- Give every command a place in the menu bar and a keyboard shortcut for frequent ones. Never make a toolbar button the only way to run a command, e.g. `"Export" in both the File menu and the toolbar`.
- Never put a critical control or message at the bottom edge of a window, which is often off screen, e.g. `a sync error at the top of the sidebar`.

## Watch

- Fit one idea on one screen that is understood in a glance, with a flat hierarchy and vertical scrolling, e.g. `the next event with its time and one button`.
- Put at most three icon buttons or two text buttons side by side, and make a main action full width, e.g. `a full-width "Start" button`.
- Use a black background, with a colour or tint only when it carries meaning. Never fill a screen that stays on for a long time with colour, e.g. `a green tint behind a finished goal and plain black during a workout`.

## TV

- Inset content 60 from the top and bottom and 80 from the sides, with at least 40 between columns and 100 between rows, e.g. `five 320-wide posters with 40 gaps`.
- Show focus by enlarging and lifting the item, and leave room for it to grow. Never show focus by colour alone or use a pointer, e.g. `a focused poster growing over its gap without covering its neighbour's title`.

## Headset

- Keep windows translucent, content centred in the field of view, and control centres at least 60 apart. Never require turning the head or holding the arms up, e.g. `a row of round buttons 60 apart below the window`.
- Use circles and capsules for controls and keep colour for bold text and large areas, e.g. `capsule buttons on a glass panel with white text`.
- Fade an object out and in to move it far. Never swing large objects through the view or animate at its edges, e.g. `a panel fading out on the left and in on the right`.
