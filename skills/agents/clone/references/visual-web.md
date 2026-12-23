# Sub-skill — Web / Visual / CSS reverse-engineering

> Domain-specific complements to the general `rules.md`. Read both at the
> start of a web/visual target. Each rule here lists the mistake that
> taught it.

---

## Probe backgrounds for visual effects

The general rule (`rules.md` §4) is: use a hostile probe input. For visual
effects specifically:

| You want to confirm…           | Probe background                                |
|--------------------------------|-------------------------------------------------|
| Refraction / lensing           | High-contrast grid; checkerboard; coloured dots |
| Chromatic aberration           | Saturated solid colours; black/white text       |
| Blur fidelity                  | Crisp serif text at multiple sizes              |
| Tint / colour shift            | Neutral grey + colour swatches                  |
| Edge/halo artefacts            | Hard horizontal+vertical lines crossing the artefact |
| Drop-shadow correctness        | Off-white solid behind a coloured artefact      |

**Never** use a photograph or a smooth gradient as the *only* probe — they
hide every kind of bug because every result looks "plausibly correct."

---

## Grid-block comparison — measuring a rebuild against the source

**The full methodology now lives in its own sub-skill: [`references/grid-pixel-compare.md`](grid-pixel-compare.md).**
Read it whenever your deliverable **rebuilds a reference image** (icon, screenshot, frame, GIF, logo) —
**not only** when the user says *"compare to the source."* Running it is part of *done* for any
fidelity-matching rebuild; if you ship one that only "looks right," expect the user to say *"you're not
using grid-pixel-compare"* (they did). In one line: compare **block-by-block** (N-cell grid, geometry vs
state scored separately, **continuous coverage for soft near-bg edges**), **validate the offline rasteriser
against the live page**, **measure the source's own bounds sub-pixel** (a hard white threshold under-measures
a white-on-near-white card — it was really 460×460, not 431×459), diagnose **offset vs shape vs timing**,
then **loop fix→re-heatmap** — measuring each red region (a thick block/whole feature is a *real* error like
corner-radius or fill-colour, not AA) — until only the 1 px edge skin is left. For a **still-frame source you'll
animate, reproduce the static frame exactly first** (trace + bake the content), score it, then add animation.
Reusable tooling: `grid-compare.py <cell>` (grid lines + interior lens), `extract-waveform.py`,
`extract-ridges.py` — see `references/grid-pixel-compare.md` for the full procedure.

**Web-specific caution — the diff can lie about direction.** When a per-feature reveal looks
reversed, verify direction in **absolute coordinates using the feature's own pixels only**.
Comparing direction *labels* across two path-ordering passes reports false flips (BFS-farthest
ordering picks either endpoint as "A"); a bbox accent-centroid **bleeds in neighbouring
strokes** and mislocates the start tip. Both gave false alarms on the fingerprint job (the real
defect was timing, not direction). See general `rules.md` §4c.

---

## SVG filter region collapse (the silent-zero bug)

`<filter filterUnits="userSpaceOnUse" width="100%" height="100%">` resolves
the `%` against the *parent SVG*, not the target element. If the parent SVG
is `0×0` (a defs-only container), the filter region collapses to `0×0` and
the filter produces no output — silently, no error.

**Fix:** leave the filter region defaulted —
`filterUnits="objectBoundingBox"` (region = element bbox ± 10%) with
`primitiveUnits="userSpaceOnUse"` so `feImage` W/H map to element pixels.

**Diagnostic:** apply the *same* filter as plain `filter:` on a debug
`<div>`. If it warps there but not via `backdrop-filter`, the filter region
is wrong (not the filter math).

---

## backdrop-filter chain order matters

`backdrop-filter: url(#displacement) blur(12px) saturate(180%)` runs the
displacement filter, then blurs the displaced result. The blur smears your
refraction back out and the rim warping disappears.

**Fix:** move blur and saturate *inside* the SVG filter, on `SourceGraphic`,
*before* the `feDisplacementMap` pass — `feGaussianBlur` + `feColorMatrix
type="saturate"` produce the same pre-filter pipeline without smearing the
output.

---

## "Real" vs fake effects

CSS pseudo-effects (`box-shadow inset`, `linear-gradient` overlays) can
approximate a rim highlight or sheen, but they don't *track* the underlying
geometry. If the user is going to tweak shape/profile/parameters and expect
the highlight to follow, generate the highlight from the same math driving
the geometry — e.g. a per-pixel canvas of `dot(surface_normal, light_dir)^n`
composited with `<feBlend mode="screen">`. Fake highlights fail the moment
the user changes a control.

---

## SVG "draw-on" line animation (stroke-dashoffset) — the phantom round-cap dot

For a line/icon that *draws itself on* (signature, fingerprint/Touch ID, logo trace): each
stroke is a path with `stroke-dasharray = L` (its own `getTotalLength()`) and an animated
`stroke-dashoffset` from `L` (hidden) → `0` (full). `dashoffset = L*(1-progress)` reveals
from the path's start tip; reverse the point list to draw from the other tip.

**Trap (costs a rebuild pass):** with `stroke-linecap="round"`, a *fully-hidden* path
(`dashoffset == dasharray`) still paints a round-cap **dot at BOTH endpoints** — the dash
boundary lands exactly on the path ends. So every not-yet-started stroke shows two premature
dots. While a stroke is *actively* drawing (`0 < progress < 1`) only the one growing-tip cap
is on-path (correct). **Fix:** set the stroke `opacity = 0` while `progress <= 0`; never rely
on `dashoffset` alone to hide a round-capped path. (`butt` caps don't dot, but you usually
want round caps for the growing tip.)

Prefer a single `requestAnimationFrame` timeline with a normalized phase `u = (t/LOOP)%1` and
per-stroke `progress = clamp((u - s)/(f - s), 0, 1)` over N staggered CSS animations — it makes
speed/pause/restart/style controls trivial and lets you bake per-stroke start `s`, full `f`,
and direction measured from the source frames.

**Second trap — faceted / rough draw (needs smoothing in TWO places).** If the path points
came from tracing/skeletonization, straight `M…L…L` segments look **polygonal** while drawing
on (a user *will* flag "not smooth vs original"). Two stages, both needed:

1. **Geometry** — the skeleton carries pixel noise. Fit a **LIGHT smoothing spline** over the
   *full-resolution* skeleton (`scipy.interpolate.splprep(s ≈ 0.10·N)`), resample densely
   (~1 pt / 3 px), re-anchor the exact tip endpoints. Interpolating RDP corner points alone
   is **not enough** — a Catmull-Rom faithfully traces the leftover jaggedness and it still
   reads as rough (this was a *second* redirect after just adding interpolation). **But do
   not over-smooth:** `s ≈ 1.2·N` (the first fingerprint pass) pulls centrelines *off* the
   ridges and caps grid-geometry similarity at ~95.6 %; the Catmull-Rom render keeps things
   visually smooth even at `s = 0.10·N`, so favour accuracy — light spline lifts geometry to
   ~98.7 % with no faceting. **Also fix the pixel-center offset:** `skimage.skeletonize`
   returns pixel *indices*; using them as SVG coords shifts the whole rebuild ~1 px (measured
   centroid Δ ≈ −1 px). Map `(y,x) → (x+0.5.._, y+0.5.._)` (pixel-center + the source's
   measured ink bias) before smoothing — worth ~1.3 pp of grid similarity.
2. **Render** — build each `d` as a **Catmull-Rom spline → cubic béziers** through those
   clean points (duplicate the endpoints so the curve passes through them):

```js
// p = [[x,y],...]; endpoints duplicated via ||
let d="M"+p[0][0]+","+p[0][1];
for(let i=0;i<p.length-1;i++){
  const a=p[i-1]||p[i], b=p[i], c=p[i+1], e=p[i+2]||p[i+1];
  d+="C"+(b[0]+(c[0]-a[0])/6)+","+(b[1]+(c[1]-a[1])/6)+" "
       +(c[0]-(e[0]-b[0])/6)+","+(c[1]-(e[1]-b[1])/6)+" "+c[0]+","+c[1];
}
```

Read `getTotalLength()` **after** setting the bézier `d` so `stroke-dasharray` matches the
curve, not the polyline.

### Rasterizing SVG for verification: rsvg-convert, not `magick`

On macOS/IMv7 here, `magick file.svg out.png` rendered a `stroke-dasharray` SVG **all-white
(blank)** with no error; `rsvg-convert file.svg -o out.png` (the actual delegate) renders it
correctly. To diff a build's animation states against source frames, rasterize each state SVG
with `rsvg-convert` then crop/scale with magick. Also: `montage` may fail to decode PNGs
(missing delegate) even when `magick convert` writes them — montage from the source GIF, use
`magick montage`, or Read frames directly.

---

## Transcribing CSS recipes — copy *all* the override blocks

A recipe's defining behaviour often lives **not** in the main rule but in a
later override block: `:not(.masked)`, `.masked`, a "NO MASK" section, a
`@media` query, or a more-specific selector further down the file. If you copy
only the first/main rule you get a plausible-but-wrong effect. The
holographic-card reverse-holo *looked* like a generic shimmer until I noticed
its signature (`clip-path: var(--clip-invert)` — holo on the frame, not the
art) was in a separate `:not(.masked)` block at the bottom of the file. **Rule:
read the whole recipe file and transcribe every selector that targets the same
element, in source order. Grep the file for the element's class before
declaring it done.**

## Maskless / generic substrate

Effects built for a specific artefact often assume per-instance assets the
generic demo doesn't have — a per-card `--mask` PNG, a `--foil` texture, a
`data-supertype`/`data-subtypes` attribute the selectors gate on. Dropped onto
a generic element those rules silently no-op (invalid `var()` → property
unset). To make them render: (1) provide safe defaults (`--foil: none;
--mask: none;`) on the root so `var(--foil)` degrades to a valid value; (2) wire
the recipe's `:not(.masked)` / no-mask branch; (3) relax attribute gates that
your generic markup can't satisfy (e.g. drop `[data-supertype="pokémon"]`).
Document each relaxation in RESEARCH.md so the deviation from source is explicit.

---

## chrome-devtools MCP patterns

0. **If `navigate_page`/`list_pages` errors "browser already running for
   .../chrome-devtools-mcp/chrome-profile", DO NOT `pkill` the chrome-devtools-mcp
   processes to clear it.** The stale lock usually comes from an orphaned browser
   from an earlier session sharing the same profile dir, and it's tempting to kill
   it — but the current session's *own* MCP server process (`chrome-devtools-mcp`,
   its `npm exec` parent, and its watchdog) matches the same process-name pattern,
   and a broad `pkill -f chrome-devtools-mcp` tears down the live connection too,
   permanently losing chrome-devtools access for the rest of the session (tools
   disappear from ToolSearch with "MCP server disconnected" and do not come back).
   This happened on the bank-balance-card job. **If it happens anyway: fall back to
   headless Chrome directly** — `/Applications/Google Chrome.app/.../Google Chrome
   --headless --disable-gpu --hide-scrollbars --force-color-profile=srgb
   --screenshot=out.png --window-size=W,H <url>` for one-shot screenshots (no
   interaction), or **Selenium** (`pip`-available in this environment, uses its own
   `--user-data-dir`, no profile conflict) for anything needing clicks/slider drags/
   console-log capture — `webdriver.Chrome(options)` with `--headless=new`,
   `driver.execute_script(...)` to dispatch `input`/`click` events, `driver.get_log
   ('browser')` for console errors, `driver.save_screenshot(path)`. Both fully
   substituted for chrome-devtools MCP on this job once it was lost.
1. **Serve at the depth you need.** If the page must fetch sibling assets
   (reference images alongside the deliverable), serve `python3 -m http.server`
   from the *project root*, not from the result folder. Otherwise relative
   fetches 404 silently and the upload code paths can't be exercised.
2. **`list_console_messages` is cheap — call it after every navigate.** A
   silent favicon 404 is fine; a silent script error is not.
3. **Async slider state.** When dispatching `input` events on `<input
   type="range">` via `evaluate_script`, the handler usually schedules a
   rebuild in `requestAnimationFrame`. Reading state synchronously returns
   *stale* values. Always `await new Promise(r =>
   requestAnimationFrame(() => requestAnimationFrame(r)))` before reading.
4. **Introspect, don't trust class names.** Read
   `getBoundingClientRect()`, `getComputedStyle()`, `filter.children` and
   their attributes via `evaluate_script`. The visible class on a button
   doesn't prove the layout shipped.
5. **File pickers can't be opened by script.** To test an upload path, build
   the file in-page (fetch a known image, wrap in a `File`), assign via
   `DataTransfer`, dispatch a synthetic `change` event:
   ```js
   const file = new File([await (await fetch(url)).blob()], name, { type: 'image/png' });
   const dt = new DataTransfer(); dt.items.add(file);
   input.files = dt.files;
   input.dispatchEvent(new Event('change', { bubbles: true }));
   ```
6. **`resize_page` may fail with "Restore window to normal state".** The
   browser is maximised; accept the current size and continue.
7. **Screenshot every meaningful state.** Numbered `verify-NN-…` files in
   the result folder. Cheap, durable, makes regressions obvious.
8. **Do set → act → assert → screenshot in ONE `evaluate_script`; don't trust
   UI state to persist across tool calls.** The live MCP cursor sits at a real
   screen position between calls and can mutate a focused form control — in the
   holo job a `<select>` silently changed value (and the data-rarity with it)
   between a pointer-only `evaluate` and the screenshot. Re-set the control and
   re-assert (`return el.value` / `data-*`) inside the same call that takes the
   state you're about to capture.
9. **Wait for eased/spring animations to settle before reading or
   screenshotting — or read the animation *target*, not the live value.** Soft
   springs (e.g. svelte `spring` at stiffness 0.066 / damping 0.25) are
   underdamped: a read ~800 ms after the input caught a mid-flight overshoot
   (85 % while the target was 32 %). Wait ~1.3 s for these, or expose and read
   the spring's `.target`. Two rAFs (#3) is enough for a one-shot rAF rebuild,
   **not** for a multi-frame spring.

---

## Browser-support reality for cutting-edge CSS

Many "modern" CSS features are *Chromium-only*. SVG filter URLs inside
`backdrop-filter` is the canonical example; Safari and Firefox silently drop
them. Always:

1. Feature-detect with `CSS.supports("backdrop-filter", "url(#x)")`.
2. Implement a CSS-only fallback (usually `blur + saturate`).
3. Surface the active mode in the UI so the user knows which they're seeing.
4. Do *not* mark the deliverable done based on Chromium screenshots alone if
   the brief implies cross-browser. State the limitation explicitly.

### Making SVG-displacement glass/refraction work in Safari (not a fallback)

`url(#svg-filter)` is Chromium-only in **`backdrop-filter`**, but supported by
every engine in the regular **`filter:`** property. So you don't need to drop
refraction in Safari — you need to change *what the filter is applied to*:

- `filter:` filters the element's OWN pixels; `backdrop-filter:` filters what's
  BEHIND it (and only Chromium honours `url()` there).
- **Fix:** clone the slice of backdrop behind the glass into a child `<div>` and
  apply the SAME SVG filter to it with `filter:`. Reuse the entire
  `feImage → feDisplacementMap → feColorMatrix → feComposite → feBlend` kernel
  unchanged — only the compositing backend moves.
- **Single source of truth:** paint every probe background into one `<canvas>`;
  its `toDataURL()` snapshot is both the displayed background and what the glass
  window refracts (so refracted pixels == pixels behind the glass, provably).
- **Window alignment:** the clone div is glass-sized with
  `background-size: stageW×stageH` and
  `background-position: -glassLeft, -glassTop` (glass box minus stage box). Update
  it on init, drag, resize, and every size/preset change (a centred element shifts
  when resized). Verify the numbers, not the vibe.

**Safari-only traps that are invisible in Chromium:**
- `feImage` default `preserveAspectRatio="xMidYMid meet"` **letterboxes a
  non-square displacement map (W≠H)** and shifts it off the bezel. Set
  `preserveAspectRatio="none"` on every `feImage`.
- Set BOTH `href` and namespaced `xlink:href` on `feImage` (older WebKit reads
  `xlink:href`).
- Move blur/saturate INTO the SVG filter (`feGaussianBlur` on `SourceGraphic`) and
  make the glass `background: transparent` — leftover `backdrop-filter: blur()`
  re-frosts the result.
- The clone div is opaque → the translucent tint must be a SEPARATE overlay ABOVE
  it (below the label); specular is baked into the filter via `feBlend screen`.

---

## A "standalone" page must run by double-click (file://)

A self-contained web deliverable will be opened by **double-clicking
`index.html`** (`file://`), not only via a dev server. Two things silently break
over `file://` and produce a blank/half-broken page with **no obvious error**
unless you open the console:

- **ES modules + import-maps.** `<script type="module">` and
  `import … from 'x'` are blocked over `file://` (CORS). The page loads, the
  HTML/CSS chrome shows, but the script never runs → blank canvas / dead
  effect. This bit the depth-sculpt job: the three.js build worked over
  `http://` (how I tested) and was **completely blank on double-click**. The
  user saw "everything is broken." Fix: ship a **UMD/global library build**
  (e.g. `three@0.159` `build/three.min.js` — r160 removed UMD) loaded by a
  **classic `<script src>`**, and write your code as a classic script / IIFE
  using the global, not `import`.
- **`fetch()` of local assets** (JSON, textures, models) also fails over
  `file://`. Inline the data, embed as data-URIs, or generate it in code.

**Always test the deliverable over `file://`, not just your `http.server`.**
In chrome-devtools MCP, `navigate_page` to the `file:///…/index.html` URL and
confirm it renders + the console is clean. "Works on the server" ≠ "standalone."

---

## HUD / canvas text — verify spacing against reference before coding

Canvas 2D has no automatic letter-spacing unless you set `ctx.letterSpacing`
(Chrome 99+, FF 113+). A common mistake is inserting manual spaces between every
character (`'C O O R D I N A T E S :'`). This makes labels look like
title-screen text when the reference uses normal tracking.

**Rule:** Before drawing any canvas text, screenshot the reference at 100% and
measure the tracking. Then:
- Normal text: no modification needed.
- Wide-tracked subtitle: `ctx.letterSpacing = '3px'` (or similar); fall back to a
  moderate manual spacing if needed — NOT per-character spaces.
- Text that appears letter-spaced: `'L I V E'` is still just `'LIVE'` with CSS
  tracking, not space-padded characters.

**Cross-check:** Drop the HUD into a screenshot and overlay the reference. If the
label widths diverge more than ~10 %, adjust before proceeding.

---

## Face opacity and colour for 3D solid meshes

Two mistakes that together make a 3D solid look like a flat X:

1. **Opacity too low (< 60% with DoubleSide).** Transparent front faces blend with
   transparent back faces, creating a "see-through" artifact where all 8 octahedron
   edges are equally visible from any angle — the flat X pattern. Fix: use ≥ 80%
   opacity. (The reference uses solid-looking teal faces, not a translucent wire cage.)

2. **Face colour too washed out.** Lerping the accent toward white by 55%
   (`accent.lerp(white, 0.55)`) produces a pale mint that barely reads as coloured.
   Use the raw accent as the base colour and let the lighting model (emissive +
   `envMapIntensity`) provide the shading variation.

---

## Raycasting / hitbox: keep the hit plane in the non-rotating group

When a card tilts, the raycaster must still let the user trigger the interaction by
hovering over the *screen-space* position of the card — not the exact 3D-world
position of the tilted mesh. Two problems with raycasting against the tilted mesh:

1. At 40° tilt the visible card face is ~25% narrower in screen space than face-on,
   so the effective hit area shrinks with tilt.
2. With `THREE.ExtrudeGeometry` the hit zone is smaller near the rounded corners.

**Fix:** Add an invisible `PlaneGeometry(CARD_W + margin, CARD_H + margin)` to
`this.group` (the non-rotating parent), NOT to `this.tilt`. Raycast against that
plane. Convert the hit point via `c.group.worldToLocal()` for the tilt calculation.
The hit area is always fixed at the screen-space card location regardless of tilt.

---

## Camera framing for tilted 3D cards

If the card has a BASE tilt (e.g. pitch 20°, yaw 18°) **and** a 3D solid that
protrudes forward, the apparent screen-space width is larger than the geometry
implies:
- A 20° pitch + solid of depth 2.16 units projects ~0.74 units extra vertically.
- An 18° yaw projects ~0.67 units extra horizontally.

Without accounting for this, tilted cards overflow the viewport edges.

**Fix:** multiply the scene span by a `TILT_BUF` (~1.12) in the camera `resize()`
function:
```js
const TILT_BUF = 1.12;
const span = n * CARD_W * TILT_BUF + gap + small_margin;
const vFit = CARD_H * TILT_BUF + solid_depth_margin;
```

Do NOT also use the full `CARD_W * 0.5` padding from an untilted layout — that
double-counts and puts the cards at 55% fill.

---

## Browser form-state caching corrupts test state across reloads

Chrome (and Chromium-based browsers) **remember checkbox and slider values across
page reloads** unless explicitly cleared. This means:
- A slider you set to `6` in one session is still at `6` after `navigate_page reload`.
- A checkbox you unchecked is still unchecked after reload, even if `checked`
  attribute is in the HTML.

**Consequence:** test results after a reload can silently use a different app state
than the HTML defaults, producing mysterious "why is the shape wrong" screenshots.

**Fix:** After any reload used for testing, explicitly reset all relevant controls
in a single `evaluate_script` call before taking screenshots:
```js
const t = document.getElementById('tiers');
t.value = '1'; t.dispatchEvent(new Event('input', {bubbles:true}));
const a = document.getElementById('auto');
a.checked = true; a.dispatchEvent(new Event('change', {bubbles:true}));
```

---

## Glass / lens effects over HTML: use backdrop-filter, not foreignObject

When the target is a **glass lens, loupe, or refraction effect** that renders live HTML
content through the glass:

- **Do NOT** use `SVG foreignObject → canvas drawImage`. The resulting canvas is
  **tainted** (Chrome security). `getImageData`/`toDataURL` are blocked, and
  `feDisplacementMap + feImage` CSS filters on tainted canvas elements may also be
  blocked for cross-source maps — the element goes transparent with no error.
- **Do** use `backdrop-filter: url(#svg-filter-id)` on a plain `<div>` with
  `border-radius: 50%`. This reads the live browser rendering of whatever is behind
  the element — never tainted, always supports the full SVG filter pipeline
  (feDisplacementMap, feBlend, feColorMatrix, feGaussianBlur, feImage, chromatic
  aberration passes).

The Snell's law displacement pipeline (§ above) is the reusable physics kernel.
For a **circular full-disc lens** (magnifying glass),
set `bezelPx = GLASS_R` and `inside = GLASS_R − sqrt(px²+py²)` — the full circle
is the refracting surface, not just a ring.

---

## SVG filter isolation test before wiring

Before attaching a new `filter: url(#id)` or `backdrop-filter: url(#id)` to any
production element, test it on an isolated plain div with known content:

```js
const test = document.createElement('div');
test.style.cssText = 'position:fixed;top:10px;right:10px;width:200px;height:50px;
  background:white;z-index:9999;font-size:14px;padding:8px;';
test.textContent = 'Filter test text';
document.body.appendChild(test);
test.style.filter = 'url(#your-filter-id)';  // or backdropFilter
// take screenshot — if it works here, wire to the real element
```

This catches: wrong SVG host size, wrong filterUnits, wrong feImage coordinates,
and displacement map encoding errors — before they silently break the production element.

*Why:* On html-in-canvas, 4 consecutive rounds of debugging (`evaluate_script` calls
to check pixels, expose snap, stop rAF loop) were needed to find the SVG
`overflow:hidden` bug. A 30-second isolation test would have surfaced it in one step.

---

## SVG host: never overflow:hidden + zero size

An inline `<svg style="width:0;height:0;overflow:hidden">` clips its own coordinate
space to 0×0. Any `<feImage>` inside will produce a transparent output (the SVG's
own clip cuts it before the filter renderer sees it). `feDisplacementMap` then
receives channels of 0 (not 128), treats this as max-negative displacement, and
shifts every pixel outside the source → element renders blank or transparent.

**Diagnostic:** element goes blank with no console error; hue-rotate / feColorMatrix
filters on the same element still work; only feImage-dependent filters fail.

**Fix:** Position the SVG off-screen instead of zero-sizing it:
```html
<svg xmlns="http://www.w3.org/2000/svg"
     style="position:absolute;left:-9999px;top:-9999px;width:1px;height:1px">
  <defs>...</defs>
</svg>
```

Do NOT use `overflow:hidden`. Do NOT set `width:0;height:0`.

---

## "Opens upward" control panel layout

A panel fixed to the bottom-right corner that opens upward requires:

```css
#panel {
  position: fixed;
  bottom: 20px; right: 20px;
  display: flex;
  flex-direction: column-reverse;  /* toggle at bottom, body grows upward */
  align-items: flex-end;
  gap: 8px;
}
```

**CORRECTED — `column-reverse` puts the FIRST DOM child at the visual bottom, not the
last.** A toggle that is LAST in the DOM under `column-reverse` renders ABOVE the body (the
panel then "opens downward" from the toggle and covers it on phones — measured on the
navigation-map-card job: body 411–828 px over a toggle at 784–828). `references/demo.md` asks for both
"toggle last in DOM" and `column-reverse`; satisfy both with `#toggle{order:-1}` (flex order
wins over DOM order, so the toggle sits at the visual bottom while staying last for tab
order). Verify with `getBoundingClientRect()`: `toggle.top > body.bottom`.

The panel body must use a **solid background** (`background: #f6f6f4`), NOT
`backdrop-filter: blur()`. Backdrop-filter on the panel lets the page content
(dot patterns, coloured elements) bleed through the background and corrupt the
appearance of text values and labels.

*Why:* Initial implementation used `margin-top:8px` to position the body below the
toggle. With `bottom:24px` fixed positioning the body then overflowed below the
viewport. And `backdrop-filter` on the panel made red dot-pattern values appear
after number labels (e.g. "80·" or "65·").

---

## Canvas 2D HiDPI — `measureText` is transform-independent

On a Retina/HiDPI display (`devicePixelRatio = 2`), a canvas sized to CSS pixels renders
at half physical resolution — text is blurry and narrow spaces (inter-word gaps, fine
borders) disappear in screenshots even though they're geometrically present.

**Fix:** size the canvas to physical pixels, then scale the context:

```javascript
function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  canvas.width  = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width  = W + 'px';
  canvas.style.height = H + 'px';
}

function draw() {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);  // reset + scale each frame
  // All subsequent coordinates are CSS pixels ✓
}
```

**Critical invariant:** `ctx.measureText(text).width` always returns **CSS pixel values**
regardless of the current transform. Confirmed by experiment: the same call with
`setTransform(1,0,0,1,0,0)` and `setTransform(2,0,0,2,0,0)` returns identical numbers.
This means layout math that uses `measureText` to compute x-advances never needs to
account for `devicePixelRatio` — just use CSS pixel coordinates throughout.

*Why this matters:* Without the HiDPI fix, at BFS=16px a 3.6 px inter-word space is only
1.8 physical pixels, which disappears under screenshot compression — text looks like it's
running together even though the layout is correct. With the fix, the same space is 7.2
physical pixels: clearly readable.

Add to resize checklist: clear the width cache (`WC.clear()`) on resize — cached widths
are in CSS pixels and remain valid across DPR changes, but font-size changes (which happen
when H changes) do require a cache flush.

---

## Canvas word-layout column width vs. circle exclusion radius

When laying out text in narrow columns with a circular exclusion, the circle radius must
leave at least **min-word-width** (≈ 40 px) of strip on each side or text will fail to wrap
around the circle — both side-strips get filtered out and the column appears blank for the
circle's full height.

Rule: `circle.r ≤ CW * 0.35` ensures each side-strip is ≥ `CW * 0.15 ≥ 38 px` (at
`CW ≥ 250 px`), which fits at least one short word per line.

Failure mode: using `r = H * 0.097 ≈ 90 px` inside a 255 px column leaves only 30 px
per side — filtered out (below 40 px minimum) — text skips the entire circle height rather
than wrapping around it.

---

## Single-flow vs explicit-column layout for newspaper text

A single-flow layout that spans the full body width will produce very long lines (30+
words each) at typical editorial font sizes, which reads as "text walls", not columns.

**Use explicit N-column layout** when the artefact is a newspaper/editorial multi-column
piece:

```javascript
const NCOLS = 3;
const CGAP  = Math.round(BW * 0.022);
const CW    = Math.round((BW - (NCOLS - 1) * CGAP) / NCOLS);
const colX  = i => BX + i * (CW + CGAP);

// Text flows sequentially: fill col 0 top-to-bottom, then col 1, then col 2
for (let ci = 0; ci < NCOLS; ci++) {
  for (let ly = BY; ly + LH <= BY + BH; ly += LH) {
    const ranges = lineRanges(ly, LH, colX(ci), colX(ci) + CW, excl);
    // pack words into ranges
  }
}
```

Exclusions (pull quotes, circle) automatically clip to each column's x-range because
`lineRanges` starts from `[colX(ci), colX(ci)+CW]`. A pull quote positioned outside a
column's x-range has no effect on that column — no special per-column filter needed.

---

## Canvas `measureText` word-width cache

Calling `ctx.measureText` on every word on every frame is expensive: a 500-word article
at 60 fps = 30 000 calls/s. Cache by `(font, word)` pair instead:

```javascript
const WC = new Map();
function wordWidth(word, font) {
  const k = font + '\x00' + word;
  if (!WC.has(k)) { ctx.font = font; WC.set(k, ctx.measureText(word + ' ').width); }
  return WC.get(k);
}
```

- Use `'\x00'` (null byte) as separator — it can't appear in a font string or word, so
  there are no false collisions.
- Measure `word + ' '` (with trailing space) to include inter-word advance in the
  returned width. The canvas then advances `x += wordWidth(w, f)` before drawing the
  next word — no separate space-drawing call needed.
- **Clear on resize** (`WC.clear()`) because `BFS` (body font size) is derived from `H`,
  so a new viewport height produces new font strings and all cached widths are stale.
- `ctx.measureText` returns CSS pixel values regardless of the current `ctx.transform`
  (confirmed experimentally — see the HiDPI section). Never adjust for `devicePixelRatio`.

---

## Multi-element orbit — evenly-spaced phase offsets

When N animated elements follow the same periodic path, distribute them evenly by
assigning phase offset `φ_i = i × 2π / N`:

```javascript
const phaseStep = (Math.PI * 2) / circles.length;
for (let i = 0; i < circles.length; i++) {
  const ph = i * phaseStep;
  circles[i].x = cx + Math.sin(t * ωx + ph) * ampX;
  circles[i].y = cy + Math.cos(t * ωy + ph) * ampY;
}
```

This gives a "follow-the-leader" procession where all elements stay evenly spaced around
the orbit at all times. Works for any Lissajous or circular path — just add `ph` to the
time argument of each trig function.

For bounce mode with N balls, launch each with an angle spread of `i × 2π / N` so they
don't all start from the same corner:
```javascript
const a = (i / N) * Math.PI * 2;
bvs[i] = { x: Math.cos(a) * speed, y: Math.sin(a) * speed };
```

---

## Controls UX: `− N +` counter for small integer quantities

For a parameter that takes a small discrete integer range (1–5 balls, 2–4 columns,
etc.), use a `−  value  +` button trio rather than a slider. A slider's thumb position
doesn't clearly convey "this is an integer" and requires careful step/min/max attributes.
The button trio is unambiguous:

```html
<div class="seg" style="align-items:center; gap:6px;">
  <button id="dec">−</button>
  <span id="val">1</span>
  <button id="inc">+</button>
</div>
```

```javascript
document.getElementById('dec').addEventListener('click', () => {
  if (count <= MIN) return;
  count--;
  document.getElementById('val').textContent = count;
  applyChange();
});
```

Guard at both ends (`<= MIN` / `>= MAX`) so the buttons silently no-op at the boundary
rather than wrapping or throwing.

---

## Effect controls — what to add proactively by effect type

Controls are part of the deliverable, not an optional extra. Ship the controls in the
same commit as the effect. **If the user has to ask for a control, that is a skill gap.**

### Controls decision table

| Effect characteristic | Required control | Why |
|---|---|---|
| Anything that animates | **Auto/pause** checkbox | User must be able to freeze the effect |
| Animation has a speed | **Speed** slider (0.1×–3×) | User needs slow-motion to study, fast to see range |
| Effect element has a size/scale | **Size** slider | Key parameter, always interesting to sweep |
| ≥2 meaningful motion modes exist | **Style** segmented buttons (e.g. Orbit / Bounce) | Single-mode demo hides half the design space |
| Effect element is replicable | **Count** `− N +` counter | More elements = richer text/layout interaction; user will ask |
| Effect-specific knob exists | Named slider or toggle | Columns, opacity, speed ratio, etc. |

### How to identify motion variants

Before coding the animation, ask: "Can this element move in more than one fundamentally
different way?" Common pairs:

- **Smooth orbit** (sin/cos Lissajous) vs **Physics bounce** (velocity + wall reflection)
- **Gravity fall** vs **Spring float**
- **Random walk** vs **Circular orbit**

If two or more modes exist, add all of them as named Style buttons. Don't pick one and
omit the others. The text-layout demo shipped with only Orbit initially — Bounce was
missing and required a user redirect. That redirect was avoidable.

### How to identify count controls

Ask: "Could the user meaningfully have 2, 3, or more of this element?" If yes, add a
`− N +` counter (min 1, max a sensible ceiling like 5). The counter costs one row in
the panel and permanently removes the "can I have more?" redirect.

Spawn logic: stagger new elements across the space (different x/y positions, different
initial velocities or phase offsets) so they don't overlap the first element.

### Controls panel structure (canonical)

```html
<!-- bottom-right, opens upward -->
<div id="panel" style="position:fixed;bottom:20px;right:20px;
  display:flex;flex-direction:column-reverse;align-items:flex-end;gap:8px;">
  <div id="body">                   <!-- grows upward -->
    <!-- rows: checkbox, sliders, seg-buttons, − N + -->
  </div>
  <button id="toggle" style="order:-1">⚙</button>   <!-- last in DOM; order:-1 = visual bottom -->
</div>
```

Solid `background` on `#body` (no `backdrop-filter` — it bleeds page content through).

---

## Verlet cloth simulation in Three.js (WebGL)

For a physics cloth hanging from fixed pin points with wind:

**Wind direction trap.** Wind applied in −Z (away from camera) moves cloth away from the viewer — visually subtle from a front-facing camera because it appears only as slight perspective foreshortening. Wind applied in +Z (toward camera) produces the dramatic "sail billowing" visible in any footage of a cloth in wind. Default dominant wind component should be +Z with a smaller ±X component for sideways oscillation.

**Wind strength multiplier.** With `FIXED_DT = 1/180 s`, `dt² ≈ 3×10⁻⁵`. A wind slider 0–3 must be multiplied by ~14 to produce visible deformation within a few seconds. Rule of thumb: `wStrength = S.wind × 14; force = wStrength × dt²`. Less than ×8 produces barely-perceptible cloth movement.

**Typed array constraint loop for performance.** Building constraints as `Float32Array` of `[a_idx, b_idx, rest_len]` triples and iterating with index arithmetic is ~5× faster than an array of objects and avoids GC pressure. With 2800 constraints × 10 iters × 3 substeps, this matters for 60 fps.

**`DynamicDrawUsage` on position attribute.** `posAttr.setUsage(THREE.DynamicDrawUsage)` before the first render. Without it some GPU drivers treat the buffer as static and may return stale geometry.

**`computeVertexNormals()` every frame.** The cloth mesh deforms, so per-vertex normals must be recomputed every frame. This is ~0.5 ms for a 28×18 grid — worth paying for correct lighting on folds.

**DoubleSide for fold-over visibility.** Use `side: THREE.DoubleSide` so the cloth back face renders when it folds over toward the camera. Without it, folded cloth has "holes" where the back face was visible.

---

## Three.js r159 colour management — CanvasTexture washes out (the silent brightening)

`THREE.ColorManagement.enabled` is `true` by default in r150+ and
`renderer.outputColorSpace = SRGBColorSpace`. A freshly created
`new THREE.CanvasTexture(canvas)` defaults to `colorSpace = ""` (**NoColorSpace =
linear**). If you use it as a **colour/albedo** `map`, Three treats your sRGB-looking
pixels as already-linear, then encodes to sRGB on output → every colour comes out
**brighter and washed out** (measured: a `#90E082` canvas fill rendered as `#C6F1BD`).

**Fix:** tag colour textures `tex.colorSpace = THREE.SRGBColorSpace`. Leave *data* maps
(displacement, bump, roughness, the emissive *mask*) at the default (linear).

**Diagnostic:** drop a `MeshBasicMaterial({map})` sphere in — Basic does no lighting, so
the rendered pixel should equal the canvas pixel exactly. If it's brighter, the
colorSpace is wrong (not the lighting).

**Calibrate by measurement, not eye.** Render → screenshot → pixel-sample (Swift
`NSBitmapImageRep.colorAt`) → compare to the source's sampled RGB → adjust albedo + light
intensity → repeat. Two or three loops lands within a few RGB of target. Eyeballing
"looks close" drifts; the camera/lighting math is non-linear so intuition is unreliable.

---

## Three.js raised terrain (clay globe / relief): displacement + bump + blur

For a 3D *relief* surface — a globe with raised land, embossed panels, puffy terrain
(NOT a flat painted texture, NOT cliff-edged extrusions):

1. **One sphere + `displacementMap`**, high segment count (256²). Displacement raises
   vertices radially — gives the relief AND a bumpy silhouette at the limb.
2. **`displacementMap` does NOT recompute normals.** A displaced-only surface stays
   flat-shaded (looks raised in silhouette but unlit on its slopes). **Pair it with the
   same height map as `bumpMap`** so the raised geometry actually catches the light.
3. **Blur the height map for rounded "clay" blobs.** Drawing land sharply then
   displacing gives *cliff* edges. Drawing the land into the height canvas with
   `ctx.filter = 'blur(26px)'` (+ a sharper second pass for a flatter plateau top)
   creates a smooth continental-shelf ramp → the soft puffy-blob silhouette. The blur
   radius IS the coastline roundness.
4. **Verify the relief numerically** when you can't eyeball: scan the globe's edge
   x-position per row. Raised land protrudes outward (smaller x) where continents meet
   the limb; ocean recedes. A bumpy edge profile = real 3D relief.

### Emissive map for a saturated region that ambient would desaturate

A pure saturated colour (e.g. electric-cyan ocean `#01ECFE`, red≈0) gets **desaturated
by white ambient/directional light**, which lifts the near-zero channel (ocean red
climbed to 27). To keep it pure: drive that region's brightness with an **`emissiveMap`**
(region=white, rest=black) + a **saturated `emissive` colour** (low in the channel you
want near zero) instead of relying on white-lit diffuse. Land (emissive-mask black) keeps
normal diffuse shading; ocean (emissive-mask white) glows saturated cyan.

### Canvas multi-polygon fill bug (turned a globe into a blank ball)

When filling many polygons (country/continent outlines) into a canvas, **fill each
polygon immediately**:
```js
polys.forEach(poly => { ctx.beginPath(); /* trace rings */ ctx.fill('evenodd'); });
```
A `beginPath()` per polygon followed by a **single** `ctx.fill()` after the loop fills
**only the last polygon** — every earlier subpath is discarded by the next
`beginPath()`. Symptom on the globe job: the land map was empty except one tiny island,
so the whole globe rendered as featureless ocean (and several "calibration" colour
measurements were silently taken of a landless sphere before the bug was caught).

### Antimeridian crossing in equirectangular canvas rendering

When drawing GeoJSON/topojson land polygons onto an equirectangular canvas (x = (lng+180)/360·W), **polygons that straddle the antimeridian (lng=±180°)** produce a `lineTo` from x≈W to x≈0 — a horizontal stroke across the *entire canvas width* at the polygon's latitude, leaving a visible ring on any 3D sphere that uses the texture.

**Symptom:** A persistent amber/teal horizontal "line" in the ocean at a specific latitude (for world-atlas 110m it appears at lat≈−16°S from Fiji/Pacific island chains). The blurred height canvas hides the same artifact; the unblurred colour canvas shows it as a sharp 50% land+ocean blend (`rgb(69,217,187)` with ocean=`#03E6FB` and land=`#86CD7C`) covering 70–80% of longitude samples at that row.

**Fix:** In the ring-drawing loop, detect a longitude jump larger than half the canvas width and use `moveTo` (break the subpath) instead of `lineTo`:
```js
if (i === 0 || Math.abs(x - prevX) > W / 2) {
  ctx.moveTo(x, y);
} else {
  ctx.lineTo(x, y);
}
prevX = x;
```
Each resulting subpath closes independently; `fill('evenodd')` fills both halves correctly. **Diagnosis method:** sample one texture row across 30 x-positions; if 20+ positions show the same intermediate blend colour in open ocean, an antimeridian polygon is the cause.

### Sphere texture artifact diagnosis — ring/line visible on rendered globe

When a horizontal band or line appears on a rendered sphere, diagnose in this order. **Do NOT start by disabling rendering channels** — that wastes iterations.

1. **Tilt test.** Rotate globe around X-axis (`rotation.x ≠ 0`). If the line moves with the tilt, it is at a fixed latitude in the texture. If it stays fixed on screen, it is a render/lighting artifact.

2. **Pixel-sample the color canvas directly.** Sample `ctx.getImageData(x, y, 1, 1)` across 20–30 x-positions at the suspect texture row (y = (90 − lat) / 180 × H). Do this **before** any other test.

3. **Interpret the sample pattern:**

   | Pattern | Diagnosis | Fix |
   |---|---|---|
   | 70%+ of samples show the **same intermediate blend** (e.g. exactly 50% ocean+land mix) in open ocean | **Antimeridian polygon crossing** — a polygon straddles ±180° lng | `moveTo` guard in polygon renderer (see antimeridian section above) |
   | Samples darker than ocean, varying with continent positions | Coastal shadow/AO blur bleeding across latitudes | Reduce `shadowBlur` to ≤4 |
   | Samples match expected texture values; ring only visible in render | Displacement/bump map boundary creating a shading ridge | Extend displacement pole taper; reduce bump scale near equator |

4. **Only after step 3**, if needed, isolate rendering channels: set `displacementScale=0`, `bumpScale=0`, `emissiveIntensity=0`, `mat.map=null` one at a time and retake screenshot. Whichever removal kills the line is the cause.

### Coastal AO shadow blur limit for equirectangular globe textures

`ctx.shadowBlur` on the color canvas bleeds into adjacent ocean pixels. On a 2048-wide × 1024-high equirectangular canvas mapped to a sphere:

- `shadowBlur=18` → 3-sigma reach = **54 px = 9.5° of latitude** — strong enough to form a near-complete latitude ring where southern-hemisphere continent clusters converge
- `shadowBlur=6` → 3-sigma reach = **18 px = 3.2°** — still forms a ring at dense island chains (~16°S)
- `shadowBlur≤4` → 3-sigma reach = **12 px = 2.1°** — confined to immediate coastline, no ring artifact

**Rule:** Use `shadowBlur ≤ 4` for coastal AO on a 2048-wide equirectangular texture. If the shadow is too subtle, increase the shadow color opacity instead of the blur radius.

### Interactive globe — mandatory interaction axes

Per `references/demo.md` "controls are mandatory," the baseline control set for an interactive globe is:

| Axis | Control | Error if missing |
|---|---|---|
| Horizontal spin | `drag.x → rotation.y` | Globe cannot face different longitudes |
| **Vertical tilt** | `drag.y → rotation.x` clamped ±1.2 rad | Globe cannot show northern/southern poles — ship blocker |
| **City/POI click → navigate** | `setActive()` computes target `rotation.y = π/2 − (lng+180)·π/180`, spring-interpolates | Sidebar is decorative; city click does nothing — ship blocker |
| Auto-spin | checkbox + speed slider | always |
| Drag cancels nav animation | `drag.mousedown → nav.active = false` | nav and drag fight |

Navigation formula: `targetY = Math.PI/2 - (lng+180)*Math.PI/180`. Normalize within π of current angle to take the shortest arc. Spring constant 0.08/frame gives a smooth ~1s settle.

---

## A UI clone's deliverable should be semantic HTML — SVG only for actual graphics

Building an entire UI-card clone as one big `<svg>` (text as `<text>`, buttons as
`<rect>`) is precise to score but reads as a drawing, not a UI — the user WILL push back
("svg is only icon, big heart, background pattern. button is not button", donation-card
job, a full-rework redirect). Default architecture for a UI-screenshot clone: **HTML/CSS
for everything that is UI** (real `<button>` with hover/active, `<nav>` tab buttons +
CSS-transition pill, `<h1>/<p>` text, gradient/radius/box-shadow in CSS), **SVG only for
genuinely graphical elements** (icons, gauges/charts, traced shapes, decorative patterns).
Baked raster fields become CSS `background-image` (the card's own rounded corners clip its
interior field for free). What replaces SVG's positioning conveniences:
- **Baseline placement**: put each text run at its measured source baseline with
  `line-height:1` + `top = baseline − (F + fontBoundingBoxAscent − fontBoundingBoxDescent)/2`
  (canvas `measureText` metrics, cached per font). Do NOT use the zero-size inline-block
  "baseline probe" trick inside positioned spans — it reads `offsetTop = 0` there while
  working on block elements, which scattered every span ~20px on first render.
- **textLength equivalent**: iterate `letter-spacing += (targetW − renderedW)/(n−1)` 2–3
  passes per run (divide rendered widths by the stage's CSS scale). Unpin (`normal`) for
  live-varying strings, re-pin on return to the scored static state.
- Keep the whole page on a fixed source-frame stage (e.g. 1200×900) scaled to the viewport
  with one `transform: scale()`, so grid-compare still overlays 1:1.
- Watch `box-sizing:border-box` vs SVG strokes: a CSS border eats INTO the box (disc
  shrank 4.8px vs the SVG stroke that straddled the circle) — grow the box by the border
  width and offset by −border to keep the painted disc identical.

## Cloning a static UI-icon card (rounded square + text + pictogram + pill button)

The reusable web-specific pieces:

- **Responsive faithful clone = one square container + container-query units.**
  `.card{container-type:inline-size; width:min(82vmin,SIZEpx); aspect-ratio:1}`, then
  express **every inner size and font-size in `cqw`** (`1cqw = 1% of card width`; e.g.
  card=802 px → `px ÷ 8.02 = cqw`) and position with `%`. The whole UI scales as a single
  unit from desktop to a 390-px phone — **no JS, no `transform:scale`**. This is the clean
  alternative to hard-coded px (doesn't scale) or a JS fit-to-viewport hack.
- **`cqw` FOOTGUN — a container-query container cannot query ITSELF.** `container-type` on
  `.card` makes `cqw` resolve against `.card` **for its descendants**, but `.card`'s OWN
  properties that use `cqw` have no matching container above them, so `cqw` silently
  **falls back to the viewport** (`1cqw = 1% of viewport width`). Symptom that cost a user
  round: `.card{border-radius:16cqw}` looked right on mobile but **hugely over-rounded on
  desktop** (230 px at 1440-wide vs the intended 118 px) — the card corners tracked the
  *viewport* while the button/text (descendants) scaled correctly, so it only broke on wide
  screens. **Fix: for the container's OWN size-relative props use a self-relative unit** —
  `border-radius:16%` (percentage border-radius is relative to the element's own box); same
  for any JS control rewriting it (`el.style.borderRadius = v+'%'`, not `+'cqw'`). Rule:
  **`cqw` for descendants only; `%`/`em` for the container itself.** Verify at ≥2 aspect
  ratios (a wide 1440×900 *and* a tall phone) — a viewport-vs-container unit bug is invisible
  at a square 1200×1200 and on mobile, only showing on wide screens.
- **Score the CARD SILHOUETTE, not just the ink.** INK (dark) + ACCENT (button glyphs)
  channels are blind to the card-vs-background edge, so the over-rounded-corner bug above
  scored ~98 % and slipped through. Add a **silhouette channel** = `|px − bg| > 45` (the
  whole card shape) to grid-compare; here it reads **99.74 %** once the radius is a constant
  16 %. Any channel you don't score is a bug you won't catch.
  - **The `>45` hard threshold only works when card and page background are high-contrast.**
    A white (`255`) card on a `#f5f5f5` (`245`) page is a 10-level edge — `sum(|Δ|) ≈ 30`,
    which never crosses a `>45` threshold, so the silhouette mask misses the card boundary
    entirely (its measured bbox collapses to whatever high-contrast *interior* content exists —
    icons, text — instead of the card edge). Use the **same continuous soft-edge coverage** as
    Rule 1's `inkFrac` (`clip((dist-lo)/(hi-lo), 0, 1)` with `lo,hi` bracketing the *actual*
    measured edge contrast, e.g. `lo=3,hi=12` for a 10-level edge) instead of a hard cutoff.
  - **Hide the on-page controls chrome before taking the silhouette-scoring screenshot** — the
    ⚙ toggle button (or any fixed-position UI you added) is non-background and will blow up the
    silhouette bbox/IoU if it's inside the viewport crop. `display:none` it via `evaluate_script`
    immediately before the comparison screenshot, not just before the "clean" hero screenshot.
- **Trace pictograms in the SOURCE FRAME coordinate system.** `skimage.measure.find_contours(mask,0.5)`
  + `approximate_polygon`, emit SVG `d`, and give each inline `<svg>` a `viewBox` equal to
  that pictogram's **frame bbox** — the paths then overlay the source 1:1 (no translation)
  and grid-compare alignment is free. A traced figure came out **pixel-perfect** (zero diff).
  Muted/semi-transparent glyphs need a **luminance** threshold, not an RGB dark test.
  A "solid" small icon can actually be a **circle badge with an evenodd knockout** (two
  contours = the tell); replace the tracer's faceted circle with clean `<A>` arcs.
  **Trace SOLID pictograms only — pixel-tracing a small thin-stroke LINE icon mushes it.**
  A 24px outline icon (2.5px strokes + JPEG AA) traced via find_contours turned a
  heart-plus into a lobeless "tooth" with a blobby plus, and a hand-heart into a solid
  black blob (the user flagged BOTH, one redirect each, on the donation-card job — audit
  every small line icon for this, not just the first one caught). For line icons, draw
  clean stroked SVG paths (reuse a close icon-library shape when one matches) and fit
  position/scale/stroke-width to the source's measured landmarks; overlap cuts (a plus
  knocked out of the heart's stroke) are a slightly-wider white halo stroke UNDER the top
  glyph — widen the halo until no stray fragment of the underlying stroke survives in the
  cut. **To decode a tiny line icon's stroke topology, print an ASCII dump of the
  thresholded ink mask** (one char per pixel) — at 20–30px the double-lines of an outlined
  rect, an interior thumb-line, and a cup edge are all directly readable off the dump,
  far less guesswork than eyeballing a blurry zoom. **Then refine the redrawn curves with
  a red/blue ink-agreement overlay loop** (both-ink dark, source-only red, rebuild-only
  blue, upscaled NEAREST): each pass reads directly as "shift this edge up 1px / deepen
  this notch / pull this tip in", which a side-by-side zoom hides — and the disagreeing-
  pixel counts give a convergence number (hand icon: 44/48 → 27/43 stray px in two
  passes). Beware over-correcting: a 1px shift can flip red-above into blue-above; move
  half the apparent error per pass.
  **Don't assume the largest contour is the whole shape** — a waving-person pictogram traced
  as two disjoint contours (body+arm+legs, and a separate head circle with a real neck gap);
  tracing only the biggest one silently ships a headless figure. Render every contour above a
  small-area threshold and preview-rasterize the traced SVG standalone (`rsvg-convert`) before
  wiring it into the page — that's what catches a missing sub-shape immediately.
- **`-apple-system` resolves to SF Pro on macOS headless Chrome** — it will mis-match a
  Helvetica/Arial-style grotesque source (wrong `a`/`1`/`e`/`w`). Put `"Helvetica Neue",
  Helvetica,Arial` FIRST and drop `-apple-system`. **Verify letterforms at 100 % zoom**, not
  by the grid number — a font swap barely moves a 40-px-cell score but is obviously
  right/wrong at zoom. Then tune tracking by measurement: if a word is too wide at the
  *correct* cap-height, only `letter-spacing`/weight is off (font-size is right).
  - **BUT the inverse holds when the source IS an Apple UI** (Wallet card, iOS settings,
    system dialog): SF Pro via `-apple-system` is then *correct* and matches with ~zero
    tuning — do NOT force Helvetica. Decide by the source's provenance: Apple/iOS artefact
    → keep `-apple-system` first; generic/marketing grotesque → Helvetica first. (clone-ui-2
    Wallet card matched SF Pro out of the box; only the VISA wordmark needed Helvetica
    bold-italic.) Measure `font-size = capHeight/0.70` per glyph-block either way — eyeballing
    oversized every label ~15 % on clone-ui-2 before the cap-height measurement fixed it.
  - **Stacked-pass card anatomy** (dark container whose top strip is a header + status
    pill, with a coloured card inset inside, big number, translucent pill button).
    Card-specific traps: the coloured card top is found by a
    *wide* fill run (a small same-colour status pill in the header is a decoy); the action
    button is usually a **dark** translucent overlay (`rgba(0,48,30,.12)`) + faint light rim,
    NOT white frosting, and its label is bold *and* compact (negative tracking to hit source
    width); a **lighter** drop shadow scores better (over-strong shadow floods the
    bottom-corner silhouette cells to 100 % vs a source ~36 %). **Measure corner radius by
    LEAST-SQUARES CIRCLE-FIT of the corner edge profile `x(y)`, NOT the tangent method** — the
    tangent method (`dy` until the corner reaches the straight edge) **under-reads ~15 %** and
    made me over-round this card *twice*. Fit `x = R − √(R²−(R−y)²)`; a low rms (<0.5 px) also
    **proves the corner is a plain circle, not an iOS squircle** (Apple's Wallet card here was
    circular — don't reach for a superellipse/`clip-path` until a circle fit actually fails).
- **Grid-compare must exclude on-page chrome.** A card-bbox aligner treats the dark ⚙
  controls toggle as "non-background" → wrong crop → score collapses (72 % vs real 98 %).
  **Screenshot the clone with the controls panel hidden** before scoring. Score INK
  (dark geometry) and ACCENT (button-band yellow glyphs, band-restricted so the yellow
  *card* doesn't pollute) separately.
- **Render the heatmap — never stop at the similarity number** (grid-pixel-compare's core
  rule, easy to skip). A per-cell red heatmap with grid lines over the rebuild showed the
  worst cells were a **thick red block at the four button corners (~35 %)** = a *real
  corner-radius error*, invisible in the 98 % headline. **Measure corner radius by tangent
  point** (topmost dark row's first-dark x − left edge = R); the naive quadratic arc-fit
  `(dx−R)²+(dy−R)²=R²` **drops the R² term and lies for large R** (claimed ~130 px; true ~98).
  Fixing it lifted INK 97.98 → 98.57 %. Only then are the remaining warm cells *just text
  glyph edges* (font hinting) + a ~1–2 px JPEG-AA rim = the raster-vs-vector floor; don't game it.
- **CORRECTED (was wrong in an earlier pass of this same job) — don't trust a single
  corner-radius fit that disagrees with its own mirror corner; recalibrate the METHOD,
  don't ship the cleaner-looking number.** An earlier pass on the "Edit This Card" button
  Kasa-fit the source's LEFT end-cap and got a clean-looking R≈23px (rms 0.09), noted the
  RIGHT end-cap fit was noisy (R≈18px, rms 5.2), and shipped 23px (`border-radius:4.16cqw`)
  as "the fix," building an edge-agreement overlay that reported it green. **This was a
  regression, not a fix** — the button's original `border-radius:999px` (a full stadium,
  R=height/2≈32px) was already correct. The tell was in the data the first time: when two
  nominally-symmetric corners of the same shape give meaningfully different radii, and one
  fit is noisy, that is a signature of a **contaminated fitting window/reference** (this
  case: probe points landing on the translucent button's alpha-blended color where it
  crosses the green gradient's own colour shift), not evidence the shape itself is
  asymmetric. **Fix that actually held up:** re-measure with a method **first calibrated
  against a shape whose radius is independently known** (here, the outer card, whose CSS
  radius was separately well-established) — confirm the method reads within a couple px of
  that known value — *before* trusting it on the shape in question. Re-measuring the button
  this way (all 4 corners, not just one) gave 31.7/37.5/31.3/37.8px, consistent with the
  original 32px stadium once a small consistent JPEG-blur-vs-crisp-render bias (also seen
  on the outer card) is accounted for. **Rule: treat "all green on the edge-agreement
  overlay" from a single pass as provisional, not final, if the underlying radius numbers
  for symmetric corners disagreed at any point in getting there — go back and reconcile
  the disagreement itself, don't silently pick the corner whose fit looked cleanest.**
- **A percentage `border-radius` on a NON-SQUARE box silently renders an ELLIPSE, not a
  circle.** Per spec, `border-radius: N%` resolves the horizontal radius as N% of the
  element's own WIDTH and the vertical radius as N% of its own HEIGHT — independently. If
  width≠height (a green inset card at 527.8×388.0px, aspect 1.36:1, is a real example), a
  single `%` value produces a flattened corner even though the number "looks" like it should
  give a circle. This is easy to miss because it still looks "roughly rounded" at a glance,
  and a Kasa/circle-fit on the rebuild will report a plausible-but-wrong single radius (the
  fit is just averaging the ellipse's two axes along whatever arc you sampled) — it takes a
  direct 45°-diagonal single-ray measurement (radius = crossing-distance ÷ (√2−1), which is
  only valid for a true circle) disagreeing between source (circular) and rebuild (elliptical)
  to surface it. Symptom on the bank-balance-card job: source read ≈38–40px on a circular
  assumption; the ellipsed rebuild read only ≈32–33px on the same assumption — an 16–18%
  gap that looked like "the radius is wrong" but was actually "the radius is fine, the
  SHAPE isn't a circle." **Fix:** when the box isn't square and a circular corner is
  intended, use CSS's two-value slash syntax — `border-radius: rx% / ry%` — computed so
  `rx%×width == ry%×height == target_R`. (The outer card in the same job is ~560×560.5,
  near-square, so this trap didn't apply there — always check the box's own aspect ratio
  before trusting a bare `%` radius on it.)
- **Edge-agreement overlay (`grid-pixel-compare.md` Rule 8) verifier traps, found building the
  above check:**
  1. *Fixed-point reference vs. a gradient surround.* If the shape's surround has its own
     gradient (a dark card fill running `linear-gradient(180deg,...)`), diffing every pixel
     against one fixed `(r,g,b)` sampled far away reads the gradient itself as "difference" and
     swamps the real, smaller diff that marks a low-contrast shape's edge (measured: two shapes
     that were visually near-perfect scored 43–58% "agreement" on this bug alone). **Fix: a
     per-ROW-adaptive reference** — sample a column 2–3px inside the crop, known shape-free, at
     the *same row*, so a vertical-only gradient cancels exactly.
  2. *A row-adaptive reference still needs to be spatially safe from OTHER shapes' corners.*
     Near a neighbouring shape's own corner curve, a "just outside shape A" reference column
     can silently cross *outside shape B* too (e.g. a green card's bottom-left corner sweeping
     its edge rightward, past a button's row-adaptive reference column) — the diff then jumps
     to a completely different surround colour and corrupts the mask. Symptom: confusing
     "double-arc" red marks that don't correspond to any real edge. **Fix: fall back to a single
     fixed reference point sampled well inside the shape's local body**, away from any nearby
     corner, when a row/column-adaptive reference can't guarantee it stays outside every shape
     near the crop edge.
  3. *`binary_fill_holes` beats a fixed-radius `binary_closing` for text-hole closing.* A closing
     radius has to be hand-tuned per text size — big enough for "Bank Balance"'s letter gaps
     erodes a small button's true corner curve. `binary_fill_holes` closes any topologically-
     enclosed gap, regardless of size, without ever touching the true outer boundary.
  4. *Circle-fitting a rounded-RECT profile across its full height overestimates the radius by
     ~2×.* A rounded rectangle's side is flat for `height − 2·R`; naively Kasa-fitting the whole
     end-cap y-range (flat run included) pulled a fit toward R=55.88px when the true,
     `getComputedStyle`-confirmed value was 23.296px. **Fit only the curved bands**
     (`y ∈ [top, top+R)` and `(bottom−R, bottom]`), or watch for a flat run (several
     consecutive rows returning the identical x) before trusting any circle fit.
- **A card need not be square — measure h/w before assuming a 1:1 pattern
  applies.** A currency-card example measured 757.6×781.0 (h/w≈1.030), not
  1:1. Card-specific traps: **`display:flex;
  flex-direction:column` + a forced `aspect-ratio` on the card silently CLIPS content** —
  default `flex-shrink:1` compresses an `overflow:hidden` child (the bordered box) to fit the
  forced height with **no console error**; drop the aspect-ratio and let every child's `cqw`
  sizing drive an intrinsic height instead. **Cap-height/0.70 font-sizing overshoots ~20-30%
  when the measured glyph includes a symbol's overshoot** (`"$100.00"`'s bbox height is taller
  than a bare digit's cap-height) or isn't cross-checked — after computing font-size from
  cap-height, verify the RENDERED WORD WIDTH via `getBoundingClientRect()` against the
  source's own word-bbox width; width survives weight/tracking differences cap-height alone
  misses (a button label came out 38% too wide despite a "correct" cap-height derivation).
  **Row pitch (top-of-text to top-of-next-text) ≠ raw glyph-bbox height** — a `line-height:1.2`
  box is taller than the bare ink bbox; measure the repeated-row PITCH as ground truth, set
  `line-height:1`, derive inter-row gaps as `pitch − fontSize`. **Reconcile hand-summed cqw
  padding against the rendered card aspect ratio section-by-section** (read each section's
  `getBoundingClientRect()`), not as one global sum — a chain of ~10 small per-section
  overshoots compounded to a card 20% too tall with no single obviously-wrong rule.
- **Corner-radius curvature contaminates a naive straight-edge measurement — sample past
  the curve.** Measuring a rounded card's left/right edge at a row too close to the top
  (inside the corner's own curve, i.e. `y < top + R`) returns the corner's x-position at
  that height, not the flat-edge asymptote, and silently under-measures the card's true
  width. On the bank-balance-card job this produced a card **2.2% too narrow** (547.8px
  measured vs 560.0px true) and showed up in grid-compare as a uniform, full-height 16px
  red rim on BOTH left and right edges in the SILHOUETTE channel — a distinctive signature
  (a real corner/shape bug shows as a *localized* patch; a full-height uniform rim on both
  sides simultaneously means the whole card's width/position reference is off). **Fix:**
  always sample straight-edge crossings at a row/column verified past the corner
  (`y > top + R` and `y < bottom − R`, checked numerically, not by eye), and cross-check
  against a `chrome-devtools` `getBoundingClientRect()` reading on the built element —
  if the DOM matches your CSS target exactly but the heatmap still shows a rim, the TARGET
  measurement (not the build) is wrong.
- **When an inset card sits at a uniform gap from its parent on 2-3 sides, its corner
  radius is very likely `innerR = outerR - gap`, not an independently-chosen value —
  check this BEFORE trusting a contaminated corner-fit.** Nested rounded-rect UI (a
  colored card inset inside a darker outer card, an inset panel inside a modal) is
  usually drawn so the two curves read as *concentric* — same centre, radius offset by
  the gap — which is exactly this formula. On the bank-balance-card job the green
  card's bottom-corner circle-fit was already flagged as contaminated (button overlay
  boundary sitting inside the fit window — see the corner-radius bullet above), so the
  shipped radius was the TOP-corner fit only (6.59cqw), assumed uniform. A user
  pointed at the formula afterward: the card's left/right/bottom gaps measured
  2.730/2.730/2.750cqw (uniform → deliberate, not coincidence), giving
  `innerR = outerR(9.507cqw) − gap(2.737cqw) = 6.770cqw` — about 1px more than the
  shipped value. Re-fitting the corner on the corrected build confirmed it (37.87px
  measured vs. 37.91px target, rms 0.08px). **Check this formula any time one of the
  nested shape's own corner measurements is flagged as noisy/contaminated** — it
  routes around the bad measurement entirely instead of trying to clean it up, and
  costs one subtraction once the gap is known. Verify the gap is actually uniform
  across the available sides first (if the gaps differ per side, the parent isn't
  concentric and the formula doesn't apply).
- **`html, body { display:flex }` on BOTH elements makes `body` shrink to fit-content.**
  If `html` is also a flex container (e.g. copy-pasted the centering rule onto both
  selectors), `body` becomes a flex ITEM of `html`'s flex context, so its width resolves
  via flex-item sizing (shrink-to-fit) instead of normal block auto-width (fill viewport).
  `body` silently shrinks to its content's width, mis-centering everything inside by
  several px with no visible error. **Fix:** put `display:flex` (for centering a single
  card) only on `body`; leave `html` a normal block. Diagnose by comparing
  `document.body.getBoundingClientRect().width` to the actual viewport width via
  `chrome-devtools` `evaluate_script` — a mismatch there is definitive, faster than
  re-guessing from screenshot pixel measurements.
- **A source's ambient shadow can be asymmetric/directional — don't default to
  `box-shadow`.** A symmetric `box-shadow` bleeds equally on all sides; if the source's
  shadow/glow is actually concentrated below the element (near-zero to the sides at the
  top, strong and very-gradually-fading below, still non-zero hundreds of px past the
  element's own edge), a `box-shadow` will paint a visible halo where the source has none.
  Measure the falloff directionally first (sample below-vs-beside the element at matched
  distances) — if it's asymmetric, build it as a separate absolutely-positioned
  `radial-gradient` layer (`z-index:-1`, sized/positioned to match the measured
  asymmetry) instead of `box-shadow`. This was the single biggest score driver on the
  bank-balance-card job: fixing the shadow's shape lifted the INK channel 87.67%→94.68%.
- **An asymmetric glow div's `top:100%` must be positioned relative to the CARD, not a
  padded wrapper around it.** On a from-scratch rebuild of this same card, the shadow div
  was placed as a *sibling* of `.card` inside a `.stage` wrapper that had its own padding
  (for layout centering). `top:100%` on a `position:absolute` child resolves against its
  **containing block** — here `.stage` (padding included), not `.card` — so the glow
  started ~176px below where the card actually ends, i.e. it didn't visually connect to
  the card at all. **Fix: make the glow div a CHILD of `.card` itself** (which already has
  `position:relative`), so `top:100%` means the card's own bottom edge. General rule: when
  a `top/left/right/bottom: 100%` (or any %) offset looks wrong, check which element is
  *actually* the containing block (nearest positioned ancestor) before adjusting the
  percentage — the number is usually right and the *ancestor* is wrong.
- **`cqw` is a length, not a percentage — a descendant's `cqw` offset must match its
  ACTUAL containing block, not the outer container you derived the number from.** All
  measurements in this project are naturally expressed "as % of the outer square card,"
  then converted to `cqw` so they scale correctly. But `cqw` doesn't care which element
  it's applied to — if a `position:absolute` child's *actual* containing block is a
  differently-positioned nested box (e.g. a button whose containing block is the green
  card, not the outer card), a `cqw` value computed as "offset from the outer card" will
  be applied from the WRONG origin and land far off target. Symptom on this job: the
  "Edit This Card" button rendered almost entirely below/outside the green card because
  its `top` was the outer-card-relative figure (82cqw) applied from the green card's own
  top (whose containing block IS the green card, established by its own
  `position:absolute`). **Fix: for every `position:absolute` descendant, explicitly
  re-derive its offset relative to its real containing block** (source_element_top −
  containing_block_top, not − outermost_container_top) before converting to `cqw`.
- **A grid-compare bbox auto-detector can be contaminated by a *correctly rendering*
  soft-edge feature bleeding a few stray pixels past its detection threshold.** After
  fixing the below-card shadow to start at full intensity right at the card edge (see
  above), `grid-compare.py`'s card-bbox finder — which walked rows until hitting a
  `dist>60`-empty gap — picked up a couple of stray shadow columns just past the true
  card edge and inflated the measured card height by a few px, which then skewed the
  crop-alignment and the DARK channel score. The fix wasn't in the shadow (which was now
  correct) but in the **verifier**: use a stricter, decoupled threshold (`dist>150`) for
  bbox/gap detection than the ~60 used for channel-coverage scoring, since the shadow is
  deliberately much subtler than the solid card body. Another instance of rules.md §4c
  ("your verifier can be the thing that's wrong") — don't "fix" a correct build to
  satisfy a measurement tool that got contaminated by the fix itself.

---

## A "flat" UI mock's page background usually isn't flat — map it on rings before assuming

On the donation-profile-card job the page bg sampled 243 at all four corners and edges, so
the build started with a uniform fill — and the first heatmap lit up a huge halo: the source
had (a) a soft **dark ambient field** around the card (~4 levels, plateau ~40px then decay,
anisotropic, absent at the corners), (b) a **light lavender glow** hugging the card's
mid-height flanks, and (c) a **second, coarser decorative grid** (77px light lines) outside
the card, plus different fade envelopes for the inside grid's H vs V lines. **Rule:** before
building any near-flat background, sample it on 2–3 rings at increasing distance from the
main element (all four sides + corners + mid-flanks), not just corners/edges.

**When the measured field defies parametric modelling, bake it.** Three rounds of
feDropShadow/blurred-rect/ellipse-gradient fitting failed the heatmap (the field was
non-monotone: darker at 30px than 10px). The working fix: mean-pool the source bg into a
40×30 RGB PNG (main element masked + nearest-neighbour inpainted, σ0.5 cell blur), embed as
a data-URI `<image preserveAspectRatio="none">` under the vector content. Use block MEAN
(median under-read by ~1.3 levels → a 0.24 cell error through the soft ramp). Same recipe
for a card's subtle interior vignette, clipped to the card rect. Content stays vector; only
the undecorated luminance field is raster.

## Stadium (full-pill) width: never measure edges at a row inside the cap curvature

A stadium's only full-width row is its vertical midline — every other row is inside the end
caps' curvature (R = h/2 covers the whole height). An edge-crossing at a row 8px above
center under-read the active-tab pill 4.6px/side (150.4 vs true 159.6 wide); the error
surfaced as persistent red cells on both pill ends. This is the corner-radius sampling trap
(§"sample past the curve") taken to its limit: for a stadium, sample the horizontal extent
at mid-height ONLY, or reconstruct `inset(dy) = R − √(R²−dy²)` and correct.

## Liquid-fill depth shading: stacked translucent copies, not a linearGradient

A liquid fill whose colour deepens with **depth below the wave surface** (donation heart,
tank/battery fills) cannot be one `linearGradient` — the gradient must bend with the curve.
Working recipe: (1) draw the surface path once, opaque, in the just-below-surface colour →
crisp top edge; (2) clip to that same path a stack of N translucent copies of it, each
`translate(0, k·dy)` (N≈12, dy≈5, fill = deep colour at α≈0.13), the whole stack under one
`feGaussianBlur` (σ≈4.5) to fuse the steps → smooth curve-following depth gradient, no halo
above the surface (the clip stops the blur). Close each copy's path with **vertical side
walls** beyond the visible area (not diagonals to the bottom corners) or down-shifted
copies lose horizontal coverage and leave light slivers at the container's edges. A second
wave layer = its own base + stack drawn on top. Bonus: the same renderer animates the Live
waves — depth shading follows the moving surface for free.

**Animating it: the second layer must VISIBLY cross the surface, or the animation reads as
one wave** (user redirect: "original seem 2 layers wave working together"). A second layer
parked 50px below the surface hides inside the depth gradient. Recipe that reads as two
cooperating waves: small vertical gap (~20px), **opposite drift directions**, different
wavelengths (e.g. λ 46 vs 60 + a weaker harmonic each), and the lower wave's amplitude
**larger** than the gap-to-surface (1.2× the surface amp) so its crests periodically rise
through the surface line; run the lower base slightly translucent (0.9) in the animated
mode so the surface reads through it — restore full opacity in the static/scored mode.
Verify with 3 screenshots ~1s apart: at least one frame must show the two crests visibly
crossed.

## Pin static text with per-run textLength — and UNPIN it for live strings

For a static rebuild scored against a reference, give every measured text run its own
`<text x=… textLength=… lengthAdjust="spacingAndGlyphs">` — position and width then match
the source exactly regardless of which font the stack resolved, so only height (font-size)
and weight remain to tune. Diagnose weight by ink-pixel-count ratio (grid-pixel-compare
Rule 6: 1.19–1.36 ratios here meant every run was one weight-step too bold; fix weight, not
size). **Trap:** the pin is only valid for the exact source string — a live-updating run
("$0" in a slot measured for "$12,000") gets stretched into giant distorted glyphs. In any
live/animated mode, `removeAttribute('textLength')` and flow the runs by measurement
(`getComputedTextLength() + gap`); restore the pins when returning to the static mode.

## Small icon corner radius — measure it, don't assume "pill" or a round-number guess

A small icon inside a button (a stop-square, the two bars of a pause glyph) is easy to
mis-round in either direction by guessing instead of measuring:

- **Don't assume a full pill/capsule** (`radius = shorter-side / 2`) just because the icon
  looks soft at a glance. On the voice-recorder-card pause icon (two 13×48px bars), a
  `radius = width/2` guess (fully rounded ends) was visibly too round — the source's actual
  corner radius was only ≈2–3px (measured by the flat-run inset method: at the very first row
  of the shape, `inset = R`; by the row where the edge reaches the shape's full width,
  `inset = 0` — solve `inset(dy) = R − √(2Rdy − dy²) = 0` for the `dy` where it flattens, which
  gives `R` directly).
- **Don't assume a round-number `cqw`/`px` guess either** — the stop-icon square was first built
  at `border-radius:2cqw` (~9px on a 460px card), nearly 3× the source's true ≈3px. Both traps
  showed up identically in a fine grid-compare heatmap: REB ink coverage HIGHER than SRC at the
  icon's own top-edge cells (a too-small measured radius in the rebuild means MORE square-cornered
  = more filled corner pixels than the source's more-rounded corner — or vice versa; read the
  sign of the diff, don't just note "there's a diff here").
- **Method:** scan rows from the shape's top edge; record the inset (distance from the
  full-width edge) per row. The row where inset first hits ~0 tells you `R` directly — no
  circle-fit needed for a shape this small (too few pixels for a reliable Kasa fit anyway).

## REC-dot / icon-next-to-text: flex `justify-content:center` centers the GROUP, not the element

A small accent element (a status dot, a badge) placed before a text label using
`display:flex; justify-content:center; gap:Npx` centers the **combined bounding box** of
(dot + gap + text) — not the dot at any specific measured position. If you've measured the
dot's own absolute target position on the source (e.g. "dot center at 24.79% of card width"),
building it via flex-group-centering will silently drift from that target whenever the text's
own width isn't exactly what the source's text happened to measure (or after any text-content
change, e.g. a live-updating timer with a different digit count). This showed up as an
otherwise-inexplicable ~1% (≈5px) horizontal offset that flipped several accent-channel grid
cells in a fine heatmap, even though the dot's *size* matched exactly.

**Fix:** once you have a measured absolute position for an accent element like this, position
it with explicit `left`/`top` (in the same unit — `cqw` — as everything else), independently of
the text. Don't rely on flex centering to reproduce a measured absolute layout; flex centering
is for "make these elements a centered *group*," which is a different design intent than "put
this element at this exact spot."

## Baked "static frame" traces need the full extraction range, not a guessed one

When tracing exact content off a source raster to bake into a static/reference mode (per
`grid-pixel-compare.md` Rule −0.5), an extraction loop's start/end bounds are themselves a
measurement that can be wrong — a scan that starts "a bit past the corner, to be safe" can
silently clip real content. On the voice-recorder-card waveform, a bar-extraction scan starting
at `x=180` (chosen to clear the card's rounded corner) missed **6 real, very faint bars** that
existed between the card's true left edge and `x=180` — invisible in a raw pixel dump (values
only 4–10 levels below background) but clearly visible in a contrast-stretched crop
(`(px−lo)/(hi−lo)·255` remapped to the near-background range). **Rule:** when tracing exact
content for a static bake, (1) scan from the source element's own measured edge, not a padded
guess, and (2) before trusting an extraction result, contrast-stretch a crop of the same region
and look for content the raw-threshold scan would have missed — corner-curve contamination is a
real risk, but so is under-scanning to avoid it. A stricter *threshold* (not a truncated *range*)
is the correct way to keep faint corner-curve AA from producing false-positive "bars"; use a
two-tier threshold (e.g. 240 for solid content, 249 to also catch faint/fading content) and keep
per-item "strength" data (how far the darkest pixel dips below background) so faint content can
be rendered at reduced opacity instead of being dropped or treated as full-strength.

---

## A fade-to-hide container silently hides "unrelated" children too — move them out

A common close/dismiss pattern sets `opacity:0` (± `transform`) on a container to fade
it out (`.card.hidden{opacity:0}`). CSS `opacity` applies to the **entire subtree**, so
any child meant to become visible *after* the container hides — a "reopen"/"undo" link,
a toast, an empty-state message — inherits `opacity:0` even though its own `display` is
correctly toggled to `flex`/`block`. The bug is silent: no console error, the trigger
(`display` change) visibly "worked" in devtools, but the element is unclickable and
invisible on screen. On the feedback-modal job, a "Show dialog again" link was a child of
the fading `.card`; clicking Close correctly hid the card but the reopen affordance never
appeared, and only screenshotting the **post-close state** (not just checking the close
button's own visible effect) caught it.

**Fix:** any element that must become visible *after* a parent's fade/hide animation
must be a **sibling**, not a child, of the fading element — positioned independently
(`position:fixed`/`absolute` relative to `body` or a shared wrapper that never gets the
opacity treatment). Verify by screenshotting the state *after* the transition, not just
confirming the trigger fired.

---

## `prefers-color-scheme` dark mode: a nested selector's explicit color silently wins over the `@media` block

Writing `.foo{ color:#111 }` for light mode and `@media (prefers-color-scheme:dark){ .foo{
color:#eee } }` looks like it should always apply in dark mode — but if a MORE SPECIFIC
selector elsewhere also sets `color` on the same element (e.g. `.parent .foo{ color:#111 }`
for a light-mode-only reason), that more-specific rule wins regardless of which one is
inside the media query, because CSS specificity is resolved independent of `@media` nesting.
On the invite-to-project-modal job, `.select-pill select{ color:... }` was correctly
overridden for dark mode, but `.member-row .select-pill select{ color:#3a3f44 }` and
`.email-bar .select-pill select{ color:#3a3f44 }` (both more specific, both light-mode-only)
silently kept their light color — role pills and the email-row dropdown rendered
dark-text-on-dark-bg, unreadable, with **no console error and a perfect light-mode
screenshot**.

**Fix:** grep every selector that sets `color`/`background`/`border-color` on an element
before writing its dark-mode override, and override at **equal or greater specificity**
inside the media query for each one — not just the base selector.

**Diagnostic that catches it — a pixel-fidelity score CANNOT:** the source has no dark
variant to diff against, so grid-compare is blind to this class of bug entirely. The only
way to catch it is to literally toggle `emulate({colorScheme:'dark'})` and read the
screenshot. Treat "toggle every declared color mode and look" as a mandatory step whenever
the deliverable declares one, independent of the fidelity score.

## Chip/tag inputs: hostile-probe with an unbreakably long value before shipping

A tag/chip list (email invite input, multi-select filter, etc.) that looks correct with the
reference's short sample values can still break on a value the reference never showed. Two
failures found by probing with one absurdly long, unbreakable string (a 70-char email with no
spaces) on the invite-to-project-modal job:

1. **A chip with no `max-width` renders at its full intrinsic text width** regardless of
   `flex-wrap:wrap` on its container — wrapping only helps once a chip *doesn't fit on the
   current line*, it does nothing to shrink a single chip that's wider than the entire
   container. The chip visually overflowed past the input box into the sibling role-dropdown.
   **Fix:** give the chip a `max-width` (e.g. `min(260px, 60vw)`) and put the text in its own
   inner `<span>` with `overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0`
   — truncate the label, never the whole chip (the remove button must stay visible/clickable).
2. **A flex ROW container (tags + a sibling dropdown + a sibling button, no `flex-wrap`) lets
   wrapped-onto-2-lines tag content grow the row's height, but a `flex:0 0 auto` sibling
   (the dropdown) stays vertically centered across the new taller row** — it visually lands
   in the middle of the wrapped second line instead of moving down with it, reading as an
   overlap bug even though nothing actually clipped. **Fix:** add `flex-wrap:wrap` to the
   outer bar too, so a sibling that doesn't fit on the tags' line drops to its own new row
   instead of centering across a height it doesn't belong to.

General rule: for ANY chip-list UI, test with (a) one value too long to fit in the whole
container and (b) enough short values to force at least 2 wrapped rows — a reference
screenshot showing only 1 short chip cannot reveal either failure mode.

## Safari: a bare `<input>` inside `flex:1 1 <px>` uses its INTRINSIC width for the flex-basis calculation, Chromium doesn't

An `<input>` styled `flex:1 1 80px` (grow, shrink, basis 80px) sits inside a `.tags` wrapper
that is itself `flex:1 1 auto` inside a row with `flex-wrap:wrap` and a sibling dropdown.
In Chromium this measures the row's needed width using the declared 80px basis and fits
comfortably next to the sibling on one line. **In Safari/WebKit, the same markup wrapped the
sibling onto its own row even though the same content clearly fit in the available width** —
confirmed by testing at an identical, generously-wide window size (Safari isn't simply
"narrower"). The likely cause: Safari's flex-basis resolution for an `auto`-basis ancestor
(`.tags{flex:1 1 auto}`) falls back toward the `<input>`'s intrinsic/UA-default content width
(~20 characters, several hundred px) rather than the descendant's own explicit
`flex-basis:80px`, inflating the measured "natural" row width enough to trigger the wrap.

**Fix — the standard cross-browser-safe flex-child pattern:** `flex:1 1 0; min-width:<Npx>;
width:0` (basis **zero**, not a px value) on the input. `width:0` combined with `flex-basis:0`
removes the browser's UA-default sizing from the calculation entirely in both engines;
`min-width` still guarantees a usable typing target. Applied on the invite-to-project-modal
job: Safari and Chromium then render pixel-identical wrap behavior at the same width.

**Why this matters beyond this one bug:** any `<input>`/`<textarea>`/`<select>` given a flex
`px` basis (not `0`) inside a row that also has `flex-wrap` and a sibling is a latent
cross-browser wrap difference — test it in both engines, don't assume a `px` basis pins the
width the way it does for a plain `<div>`.

---

## A native `<select>` sizes its rendered box to its WIDEST option, not the selected one

Cloning a dropdown pill that should hug its *currently selected* text (e.g. "Anyone with
link ⌄" sized snugly around those three words) breaks silently if the `<select>` has other,
longer `<option>`s in its list ("No one (link disabled)") — every browser sizes the
element's own box to fit the widest option in the whole list, not the one actually being
displayed. On the invite-to-project-modal job this inflated a pill by +13% width with no
console warning and no visual "error," just a pill that looked subtly too wide/loose
compared to the reference — confirmed by comparing `canvas.measureText` of the selected
option's text (118px) against the actual rendered box (207px, matching the widest option's
157px + padding).

**Fix:** measure the *selected* option's text at the select's own computed font (canvas
`measureText`), add its padding+border, and set that as an explicit inline `style.width` —
on load AND on every `change` event (so switching options keeps the pill snug, matching a
reference where the control visibly resizes to its content):

```js
function sizeSelectToSelection(sel){
  var cs = getComputedStyle(sel);
  var ctx = (sizeSelectToSelection.c ||= document.createElement('canvas')).getContext('2d');
  ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  var textW = ctx.measureText(sel.options[sel.selectedIndex].text).width;
  var extra = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
            + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
  sel.style.width = Math.ceil(textW + extra + 2) + 'px';
}
document.querySelectorAll('select').forEach(function(sel){
  sizeSelectToSelection(sel);
  sel.addEventListener('change', function(){ sizeSelectToSelection(sel); });
});
```

**Diagnose it before assuming a padding bug:** if a pill's width is off but its *padding
values in devtools look correct*, dump every option's `measureText` width vs the selected
one's — a gap there (not in your CSS) is the tell.

## When you change a layout property, grep for every `position:absolute` sibling with a hardcoded offset

Increasing a container's `padding-top` (or any change that shifts where a flow starts)
does NOT move a `position:absolute` sibling that has its own hardcoded `top`/`right` —
that sibling is positioned relative to the container's edge, not the flow content, so it
silently stays where it was while everything else moves. On the invite-to-project-modal
job, fixing the header's vertical position (padding-top 28px→44px, a real bug — see below)
left the close (×) button — `position:absolute; top:26px; right:26px` — exactly where it
used to be, now 31px too high and no longer aligned with the header row it's supposed to
sit in. This is easy to miss because the fix that caused it *looked* successful (the header
now matched the reference) and the close button's own styling didn't change.

**Rule:** after any edit to a layout property that shifts vertical/horizontal flow (padding,
margin, an element's height), grep the stylesheet for every `position:absolute`/`fixed`
sibling in the affected region and re-derive its offset — don't assume "I didn't touch that
rule" means "that rule is still correct." Verify by re-measuring the moved element's ink
position against the reference (see the ink-band method below), not just the elements you
directly edited.

## Root-cause vs. downstream compensation: a correctly-landing measurement can still be hiding an upstream bug

A DOM-rect measurement matching its target (e.g. "the dashed separator's top offset is
121.6px, target 121.6px — verified!") is not proof the elements ABOVE it are correct — you
may have tuned that one element's own margin to compensate for an upstream error, landing
it in the right place while leaving the real bug (the header sitting 16px too high) intact
and invisible to that specific check. This happened on the invite-to-project-modal job:
the dashed-separator's `margin-top` was increased to make ITS OWN position match target,
which "worked" (the number matched), while the header text/icon above it remained
mismeasured — the two errors happened to cancel out at exactly the separator's position and
nowhere else.

**Diagnostic that catches this class of bug:** measure ink position directly (pixel-scan
the actual rendered dark pixels' bounding box), not just DOM `getBoundingClientRect()`
offsets, and do it for EVERY element in a chain, not just the one whose position you're
currently trying to fix. A DOM-rect-only measurement can't tell you whether an element's
own top/margin is correct in isolation, or whether it's a compensating hack riding on top
of a bug one level up. When re-verifying a fix, walk the whole chain from the top of the
card down, not just the element you just touched.

## Measure ink position with pixel-scanning, not just DOM rects, when auditing a rebuild's own claimed fixes

`getBoundingClientRect()` tells you where your OWN box model thinks an element is — it
can't independently confirm the element is in the right place relative to the SOURCE,
because "right place" is defined by the source's pixels, not your CSS. To audit whether a
text block (or icon) sits at the correct offset from a card's top:

1. Pixel-scan the SOURCE for the ink bounding box of the feature (rows/columns containing
   pixels darker than a background threshold), in the source's own raw coordinate frame.
2. Subtract the source's own measured card-top (sub-pixel edge-crossing, see the card-bbox
   section) to get "offset from card top."
3. Do the identical pixel-scan on the REBUILD's raw screenshot, in ITS OWN raw coordinate
   frame, subtracting the rebuild's own detected card-top (same `card_bbox` function used
   for grid-compare, largest-connected-component).
4. Compare the two offsets directly — they're now in the same normalized "distance below
   this card's own top" unit regardless of where either card sits in its screenshot canvas.

This is the method that caught the header being 16px too high on the invite-to-project-modal
job — a DOM-rect check alone (`h1.getBoundingClientRect()`) only tells you the box position
relative to YOUR OWN modal element, which is circular if the bug is that the modal's own
padding is wrong. Ink-position-vs-source is the only check that's independent of your own
CSS assumptions.

## A small stadium/pill's measured width from a source raster can be unreliable — know when to stop trusting it

Repeating the exact same width measurement (sub-pixel edge-crossing) on 4-5 nominally
identical small pills (~60-90px wide, ~30-40px tall, rounded/stadium ends) in the SAME
source image, at what should each be the pill's own true vertical center, returned values
swinging by >25% (64.7px to 83.3px) on supposedly identical geometry ("Can Edit" appearing
twice with different rendered widths). This is not a real shape difference — it's
measurement noise at the JPEG/anti-aliasing floor for small elements, amplified by how
little margin-for-error a ~30px-tall stadium end-cap curve leaves for picking the "true"
mid-height row (see the existing stadium-sampling-inside-the-cap-curvature trap above,
which this compounds).

**Rule:** if repeated measurements of nominally-identical source geometry disagree by more
than the defect you're trying to detect, STOP tuning against that number — you're chasing
noise, not signal (this is rules.md §4 rule 5 / grid-pixel-compare.md Rule 5's "know the
ceiling," applied to a measurement instead of a build). Take the most legible single sample,
apply a reasonable value, and move on; don't iterate padding-by-padding against a target
that itself can't reproduce.

## Zoom every decorative icon to check its TOPOLOGY, not just its rough proportions, before calling it "close enough"

A small decorative icon (a header avatar-placeholder glyph, a badge) is easy to approximate
"in spirit" — same rough silhouette, right color, plausible at a glance — while actually
having a **different structure** than the source: a missing ring, a badge attached the wrong
way, an extra element the source doesn't have. On the invite-to-project-modal job, the
built icon was a plain filled circle background + solid person glyph + a "+" on its own
white badge-circle. The source (confirmed only after the user pointed at a 5x-zoomed crop)
was actually: a **thick ring with a ~70° gap**, the "+" sitting directly in that gap (no
separate badge), wrapping the same person glyph. My own earlier audit pass had looked at
this icon, noticed *some* difference ("ink extends higher, proportions differ"), and filed
it under "decorative icon, hand-built approximation, doesn't need exact tracing" — i.e. I
had already looked and still missed that the topology itself (a broken ring exists at all)
was wrong, not just the proportions of what I'd built.

**Rule:** before writing off any decorative icon's fidelity as "good enough" or
"approximation, not required to trace exactly," crop and upscale (3-5x, `Image.resize` with
LANCZOS) the source region FIRST and look at it as a diagram, listing every distinct visual
element (how many strokes, are they open or closed shapes, does anything overlap/attach to
anything else) before building or judging your build against it. A quick glance at normal
screenshot resolution (the icon might be 60x60px or smaller in the source) is not enough
resolution for the eye to register a thin ring-gap or a badge-vs-no-badge distinction —
this is a resolution problem, not a diligence-of-look problem, and zooming is the concrete
fix. Grid-compare's aggregate score will NOT catch a topology error in a small element (a
wrong-but-similar-sized icon barely moves the percentage) — only a direct zoomed visual
comparison does.

---

## `backdrop-filter: blur()` is NOT a Gaussian above ~25–30 px in Chromium — the backdrop comes BACK

An offline Gaussian fit of a glass material tells you the σ the *source* used. It does
**not** transfer to `backdrop-filter`. Measured on the liquid-glass-menu job (residual
local-σ of card text seen through the panel; the source frame reads **0.38**):

| CSS `blur()` | 0 | 14 | 18 | **25** | 50 | 100 |
|---|---|---|---|---|---|---|
| residual structure | 13.2 | 0.81 | 0.58 | **0.59** | 2.07 | 4.01 |

Past ≈25–30 px the sharp backdrop **returns** — text behind the panel becomes legible
again, and it keeps getting worse as the radius grows. The offline fit for that same
material wanted σ ≈ 70 px; shipping 70 px produced a *visibly* worse panel than 25 px.

Neither obvious workaround helps (both measured):
- **Stacking functions** on one element — `blur(20px) blur(20px)` … `blur(12px)×5` — is
  *worse* than the single best radius, monotonically with total blur work.
- **Nesting** two `backdrop-filter` elements composes (the inner samples the outer's
  output) but scores worse than the single blur; and an outer `blur(0px)` element
  **kills** the inner's backdrop entirely (it samples the outer's own empty content).

**Rules:**
1. Use the offline fit to *understand* the material, then **re-calibrate the shipped
   parameters against the rendered page** (screenshot → compare to the source), never
   transplant σ.
2. Keep the radius inside the well-behaved band and re-fit `saturate`/tint at that
   radius — the colour field will want more blur than the structure does, and they
   disagree. Prefer the structural criterion: a legible backdrop through the glass is a
   visible defect, ~1 point of colour RMSE is not. Say which you chose and why.
3. Score the material on **two** numbers, not one: (a) the panel's colour RMSE and
   (b) the residual local-σ of a known high-contrast feature behind the glass. A single
   RMSE will happily pick a radius that leaks the backdrop.

---

## A glass layer's `backdrop-filter` sees nothing if you nest it in a wrapper div

`#menu > #menuGlass` with `backdrop-filter` on the child filtered **nothing** — the stage
behind it stayed perfectly sharp at every radius (measured Δ local-σ = −0.12 across
blur 0→140, i.e. the filter was inert). Moving the glass to be a **direct child of the
stage**, a sibling of the backdrop content, made it work immediately (σ 9.47 → 2.30).

An isolation test on a minimal page did **not** reproduce it (clip-path on the wrapper,
ancestor `transform`, `isolation:isolate` all filtered correctly there), so do not expect
to find this by reasoning about backdrop roots — find it by bisecting the real page.

**Rule:** put the glass layer and everything it must filter in the **same paint parent**.
If you need a group (shadow / glass / rim / content), make them all siblings and let DOM
order be the z-order, then clip each one that needs clipping individually.

**Corollary trap when bisecting:** a rAF loop that re-applies `style.clipPath` (or any
property) every frame silently reverts your `evaluate()` mutation within 16 ms, so every
"I removed X and it still fails" result is a lie. Override with a stylesheet rule marked
`!important`, or stop the loop first.

---

## A glass panel must have its own drop shadow KNOCKED OUT, or it blurs its shadow into itself

A soft drop shadow drawn under a `backdrop-filter` element is part of that element's
backdrop, so the glass blurs the shadow back into its own fill and the whole material goes
dark. Measured: panel mean L **146** with the shadow present under it vs **176.9** once
knocked out — the source reads **174.8**, so this single bug accounted for the entire
"my glass is too dark" symptom, and no amount of tint tuning would have fixed it.

**Fix:** clip the shadow to the region *outside* the silhouette — an outer rect plus the
panel path with `clip-rule="evenodd"`:

```html
<clipPath id="outsidePanel" clipPathUnits="userSpaceOnUse">
  <path id="knockPath" clip-rule="evenodd"/></clipPath>
<g clip-path="url(#outsidePanel)">
  <path id="shadowPath" filter="url(#shadowBlur)" fill="rgba(0,0,0,.30)"/></g>
```
```js
knockPath.setAttribute('d', `M0 0H${W}V${H}H0Z` + silhouettePath);
```

The knockout is invisible (the glass covers the inside anyway) and the rim still picks up
a little shadow from just outside, which is what a real material does.

---

## Rim strokes must be INSET, not centred on the silhouette

A `stroke-width:2.6` rim centred on the panel path paints 1.3 px **outside** the clip, and
the sub-pixel edge detector then measures the panel **2.5 px oversize on every edge**
(721.7 → 725.0 wide). That reads in a heatmap as a red strip down the whole edge and looks
like a geometry error when the geometry is exact.

**Fix:** generate the rim from a *shrunk* copy of the same path (`hw-k`, `hh-k`,
`span-k` for `k` ≈ half the stroke width) rather than stroking the silhouette itself. After
insetting: left −0.2, right −0.9, top −0.2, bottom −1.3 px vs source.

---

## Never threshold ink at a value inside the glass's own brightness range

Measuring a toolbar glyph's ink box at `L < 110` when the glass pill's *interior* sits at
L ≈ 112 reported the palette icon as **86 × 94 px**; it is **76 × 64**. The threshold was
inside the background's own value range, so noise, the rim and the refraction all counted
as ink and the bbox ran away. The same features measured cleanly at `L < 58`.

**Rule:** pick the threshold per *substrate* from its own 50 %-crossing (`grid-pixel-compare.md`
Rule 2b) — e.g. ink ≈ 5 on a 176 card → 95; the same ink on a 112 glass pill → 58 — and
**use the identical threshold for the target table and for the verification**. Mixing them
(targets measured at 130, verification at 110) produced a phantom "every run is 7 px too
narrow" that survived two rounds of "fixing" the letter-spacing solver.

---

## Font-robust text placement: canvas metrics for the baseline, DOM advance for the width

For a UI clone whose source font you do not have (SF Pro on a Linux box), do **not** bake
pixel `top`/`width` values — place each run from its measured **source ink box** using
runtime font metrics, so the ink lands correctly whatever font the viewer has:

```js
const m = ctx.measureText(str);                       // canvas, same engine
const asc = m.actualBoundingBoxAscent;
el.style.top = (inkTop + asc) - (size + m.fontBoundingBoxAscent
                                     - m.fontBoundingBoxDescent)/2 - size*INK_FIX;
```

Two things the textbook formula misses:
- **A residual ink offset** between canvas `actualBoundingBoxAscent` and DOM rendering,
  ≈ **0.075 em** on this engine (2 px at 34 px, 4 px at 47 px, 6 px at 68 px). Subtract it;
  expressing it in `em` keeps it sane across sizes.
- **Solve the width pin in DOM-advance space, not canvas space.** Canvas and DOM advance
  disagree by a px or two per run, so a letter-spacing solved from `measureText` alone
  under-shot by up to 10 px. Read `el.getBoundingClientRect().width` at
  `letter-spacing:0`, take only the bearings from canvas, then
  `ls = (inkTarget − (domW − bearings)) / (n − 1)`.
- **The element must already be in the DOM** when you place it — `getBoundingClientRect()`
  returns 0 otherwise and the width pin silently no-ops. Append first, place second.

Result on this job: 17 of 18 features within ±3 px of the source ink boxes, with a font
that is not the source's.

---

## A constant same-sign offset on EVERY feature is the stage transform, not the elements

On the navigation-map-card job every measured ink box — pill, buttons, icons, text, puck — came
out exactly +3 px in x. The stage (fixed 2160×2700 source frame, one `transform: scale()`) was
centred on the *card's* centre (1077) instead of the *frame's* centre (1080), so at scale 1 the
whole frame slid 3 px. **Rule:** when `measure.py`-style diffs show the same delta on unrelated
features, fix the single transform that positions them all (centre the frame on its own centre
in capture mode) — never nudge elements one by one.

## Fitting a procedural 3D scene (city map, terrain) to a single still render

1. **Recover the camera from things with known constant size** — road edges, lane dashes, curb
   pairs. Their screen width vs row gives the horizon; with it, the curbs and dashes must
   inverse-project to constant world X at every row (here ±9.2 m and ±1.8 m), which validates the
   camera before any building is placed.
2. **Inverse-project screen anchors into world boxes:** base corners (ground plane, Z=0) give X and
   the front Y; the front roof edge gives Z; the back roof edge, intersected with the plane z=Z,
   gives the back Y. Use the identical projection code as the page (a Python copy that differs by a
   fraction of a degree misplaces tall buildings).
3. **Draw the fitted boxes as a wireframe over the contrast-stretched source** (roof outline +
   front base + corner verticals, colour per block row). Misplaced masses are obvious at once;
   eyeballing side-by-side renders is not.
4. **A stylised source may not have one consistent camera** — its receding roof edges converged far
   closer than its ground lines. When one camera cannot hit both, match the ground and the large
   masses, then score the scene as its own region (grid-pixel-compare Rule 4b) and say so; do not
   chase the residual.
5. **Calibrate face shading from samples, not intuition:** the source's south walls were 205–215 on
   243 roofs — far darker than a "lit" guess of 237 — and courtyards sat in shade. Soft (blurred)
   cast shadows plus a contact shadow around every footprint carried most of the match.

## Common visual deliverable checklist additions

Layer this on top of the general checklist in `rules.md` §8:

- [ ] Tested at desktop + at least one mobile width (`resize_page` 375×800).
- [ ] No favicon 404 (data-URI favicon link in `<head>` is enough).
- [ ] Probe-background sweep: at least 3 backgrounds including one hostile
      (grid / checker / text).
- [ ] If the artefact has live controls, every control's effect proven by
      a min-vs-max screenshot pair.
- [ ] **Opened over `file://` (double-click), not just the dev server** — no
      ES-module/import-map or local `fetch()` that breaks standalone use.
- [ ] If the deliverable has a controls panel, verify: body opens in the correct
      direction (upward when anchored at bottom — measure `toggle.top > body.bottom`); all value labels fully visible
      (not clipped by panel edge or viewport); solid background (no backdrop-filter
      bleed); sliders actually update the effect (not just the display).
- [ ] **If the deliverable is an interactive globe:** (a) drag wired for both X (horizontal) AND Y (vertical, clamped ±1.2 rad); (b) city/POI sidebar click animates globe to center that city; (c) coastal `shadowBlur ≤ 4`; (d) equirectangular polygon renderer has antimeridian guard; (e) scan color canvas at lat≈−16°S for the antimeridian ring before shipping.
- [ ] **If the CSS declares `prefers-color-scheme:dark`,** actually toggle
      `emulate({colorScheme:'dark'})` and screenshot — a fidelity score against
      the (light-only) source cannot catch a more-specific light-mode selector
      silently beating the dark-mode override (see the `prefers-color-scheme`
      specificity trap above).
- [ ] **If the deliverable uses `backdrop-filter`:** the radius was calibrated against
      the RENDERED page (not an offline Gaussian fit), and scored on BOTH panel colour
      RMSE and the residual structure of a known feature behind the glass.
- [ ] **If a glass element has a drop shadow:** the shadow is knocked out under the
      silhouette, else the glass blurs its own shadow and the material goes dark.
- [ ] **Rim/border strokes inset**, not centred on the silhouette (else the measured box
      is oversize by half the stroke on every edge).
- [ ] **Ink thresholds chosen per substrate** and identical between the target table and
      the verification pass.
- [ ] **If the deliverable has a chip/tag list** (email input, multi-select),
      hostile-probe it with one value too long for the container and enough
      short values to force 2+ wrapped rows before shipping — the reference's
      single short sample cannot reveal overflow or sibling-overlap bugs.
