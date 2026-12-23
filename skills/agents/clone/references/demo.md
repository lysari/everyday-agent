# Sub-skill — How to make a demo

- **Demo Creation**: demo should show only the effect with working controls, not a landing page or other UI elements. The demo is focused on showcasing the effect itself.
- **Controls are mandatory — add them proactively, before the user asks.** Do not wait for a user prompt like "add controls" or "add X style". If you ship a demo without complete controls, that is an incomplete job, not a missing user request.
- **Effect Controls — enumerate ALL controllable dimensions of the effect:**
  Every animated or interactive effect has several axes the user will want to explore. Identify them from the artefact and add a control for each. Default set for any moving/physics-based effect:
  | Dimension | Control type | Notes |
  |---|---|---|
  | Auto / pause | Checkbox | Always. Syncs with canvas click-to-pause. |
  | Animation speed | Slider (0.1×–3×) | Always if the effect moves. |
  | Element size / scale | Slider | Always if the effect has a size parameter. |
  | Animation style variants | Segmented buttons | Add whenever ≥2 meaningfully different motion types exist (e.g. Orbit vs Bounce). Identify variants from the artefact first; add them as distinct named modes. |
  | Element count | `− N +` counter | Add whenever the effect element is replicable and count affects the visual (1–5 balls, 1–3 rings, etc.). |
  | Effect-specific params | Slider or toggle | Whatever is unique to this effect (e.g. Columns for a text layout demo). |
- **Style variants are not optional extras.** If an animated element has a smooth mathematical path AND a physics-based mode (bounce, gravity, spring), both belong in the demo. A demo with only one motion style is incomplete.
- **Count controls are not optional extras.** If the effect element can be meaningfully multiplied (more circles → more exclusion zones, more cards → broader coverage), the count control belongs in the demo from the start.
- **Controls placement**: bottom-right corner, fixed, opens upward (`flex-direction: column-reverse`). Solid background (no backdrop-filter). Toggle button last in DOM. See `references/visual-web.md` for the exact CSS pattern.
