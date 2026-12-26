# Motion

Apply when adding or changing animations, transitions or motion.

Source: Apple for motion with a purpose, closing along the path a view opened, letting people act before motion ends, keeping frequent actions still, and reduced motion. Own for every duration, curve, overshoot and squash number and for the frame checks.

- When the project has its own motion skill or guide, read and follow it first. Its easing curves, durations, motion variables and reference code replace every conflicting rule here and in the framework rules, e.g. `a project guide that sets a 420ms panel slide and reads its duration from a variable keeps both`.
- Add motion only to show what changed or to answer a gesture, close a view back along the path it opened, and let people act before it finishes. Give an action people repeat all day its press state and nothing more, e.g. `a sheet that slides up closes downwards, and moving between table cells animates nothing`.
- When the project has no motion guide, animate state changes, opening and closing views, and layout changes with a spring or an ease-out curve lasting 150ms to 350ms. Never use linear timing or an instant jump, e.g. `a dropdown opening with a spring over 300ms`.
- Slow every moving element to a near stop before its end position, when closing as well as opening. Never end a move at high speed, e.g. `a closing panel moves fastest in the first half and slows into place`.
- When a panel, menu or highlight opens or moves, go slightly past the end position and settle back, with a smaller overshoot for a smaller element. Never overshoot a fade or a colour change, e.g. `a large sheet passes its end by several pixels, a small icon by a few percent of its size`.
- Stretch a highlight along its direction of travel while it moves, thin it across, and return it to its exact shape at rest, e.g. `a selected-item marker grows longer and thinner between two items, then fits the new item exactly`.
- On press, squash a button or clickable item slightly shorter and wider, then spring it back on release, e.g. `a button presses to 1.08 wide by 0.9 tall and returns to 1 by 1`.
- Run a container and its content over the same total duration, the container leading on open and the content leading on close. Never finish one long before the other, e.g. `a card grows first and its text follows a moment later, both finishing together`.
- Start an interrupted move from the position, size and scale on screen, never from its first frame or resting value, e.g. `closing a half-open panel continues from half open`.
- Never scale a block of text to move it; shift its position instead, e.g. `a paragraph slides 3 pixels into place at full size`. A press may scale its label together with its item.
- When the user asks for reduced motion in system settings, remove movement and show the end state at once, in stylesheet and script-driven motion alike, e.g. `an opened section simply appears open`.
- After adding or changing motion, sample position or size on every frame of an open, a close and an interrupted move. Check that peak speed falls in the first half, end speed is near zero, an interrupted move does not jump, and no temporary motion state remains at rest, e.g. `frame samples of a closing panel with peak speed at 35% of the duration`.
