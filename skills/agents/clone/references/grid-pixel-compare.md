# Sub-skill — Grid-pixel comparison (rebuild ⇄ source fidelity)

> How to compare a **visual rebuild** against its **source** at the grid-pixel level,
> put a **number** on the match, and drive that number up toward the source. Domain of
> use: any raster/GIF/video visual effect you rebuild as SVG/canvas/WebGL and must prove
> faithful (fingerprint draw-on, logo trace, UI reconstruction, animated glyph, …).
>
> These are **rules**, not suggestions. When the user says *"compare to the source"* or
> *"make it N % like the original,"* this is the procedure — follow it in order. Read
> `references/visual-web.md` too for the web-specific traps; this file owns the *measurement*.
> This procedure (`grid-compare.py`, `extract-ridges.py`) took a rebuild from 96.4 % → 98.9 %
> grid-pixel match.

## Rule −1 — When a deliverable rebuilds a reference image, RUN this. Don't wait to be asked.

If your artefact reproduces a specific reference (icon, screenshot, frame, GIF, logo) and fidelity
is any part of the brief, running grid-compare is part of **done** — not a step you do only when the
user says "compare to the source." On the voice-recorder job I shipped a rebuild that "looked right"
and the user had to tell me twice ("seem you not use grid-pixel-compare"). **"Looks right" is not a
number.** Before declaring a reference-matching rebuild done: write `result/grid-compare.py`, run it,
**produce the actual `verify-05` heatmap PNG + `verify-06` overlay as files** (never *describe* a
comparison you didn't render — the user will ask "or just imagine?"), and report the score. If the
number isn't there, you're code-complete, not done.

## Rule −0.5 — Single still-frame source you'll animate: reproduce the STATIC frame first, to target, THEN animate.

When the source is one still (an app icon, a screenshot) but the deliverable animates, a live/animated
rebuild **cannot** be grid-scored against the still — its content is a different draw (Rule 4b), and you
can't tell a real geometry error from animation phase. So do it in two passes: (1) build a **Static
(source) mode** that reproduces the frame exactly — **trace the exact content from source pixels and
bake it** (waveform bars, text value, positions), not a procedural approximation — drive *that* to the
fidelity target with the fix→re-heatmap loop (Rule 4c); (2) only then layer animation on top (a Live/Static
toggle), reusing the baked frame as the seed. The user asked for exactly this ("first skip animation, make
it 99 % first"); it's also just correct — you can't hit a high number against a still any other way.

---

## Rule 0 — Never eyeball fidelity. Score it.

"Looks close" is not a measurement and drifts. Produce a **reproducible number** with a
script that any later agent can re-run from the repo. A rebuild is not "faithful" until a
committed script prints the similarity. Save it as `result/grid-compare.py`.

---

## Rule 1 — Compare block-by-block, not pixel-by-pixel.

A raw per-pixel diff of a rebuild vs the source is **unreadable**: a 1–2 px anti-aliasing /
sub-pixel stroke shift lights up every edge red even when the rebuild is correct. **Always**
use an N-cell grid instead:

1. Overlay the **same grid** (e.g. 15 px cells) on the source frame and the rebuild rendered
   at the *same normalized time* `u = frame / total_frames`.
2. Per cell, classify pixels and take **two** coverage fractions:
   - `inkFrac` — **geometry** (any non-background pixel).
   - `stateFrac` — **animation state / timing** (e.g. the accent colour: red coverage).
3. Score geometry and state **separately** — they fail for different reasons and must be
   diagnosed apart:
   - `ink_sim  = 1 − mean_occupied(|inkFrac_src − inkFrac_reb|)`
   - `state_sim = 1 − mean_occupied(|stateFrac_src − stateFrac_reb|)`
   - `overall = mean(ink_sim, state_sim)`  (per frame, then averaged across frames)
   "Occupied" = a cell where either image has ink (`>0.03`). Also count **bad cells**
   (`|diff| > 0.25`) as a second, harsher lens.
4. Sample **densely across the whole loop** (e.g. every 6th frame over grey-hold, the draw
   sweep, and the state-hold), not 2–3 hand-picked frames.
5. Render a **heatmap**: colour each occupied cell green→red by its diff, **draw the actual
   CELL-spaced grid lines on top** (so it reads as a grid, not a blur), rebuild ghosted underneath.
   It **localises** *which cell* drifts. Make **cell size a CLI arg** (`grid-compare.py <cell>`) so
   you can re-run coarse↔fine on demand, and **upscale fine grids ~2×** so small cells stay legible.
   Finer cells localise better but score harsher (they start measuring AA — Rule 1's warning); report
   two sizes (e.g. 16 px block + 8 px fine) rather than trusting one. When the user says *"make the
   grid smaller / lower level,"* they want a finer cell — halve it and redraw.
6. **A fine grid + two extra diagnostics catch a UNIFORM stroke-weight error the coarse
   per-cell mean averages away.** A coarse block score of 99 % can hide text that is
   systematically **too bold/thin** — every cell is only slightly off, so the mean stays high.
   When the user says the comparison "seems wrong" (or before declaring done on a text-heavy
   rebuild), run the fine grid AND:
   - **Per-channel pixel-count ratio** `REB_on / SRC_on`. **>1 ⇒ too bold/thick, <1 ⇒ too
     thin.** Fix by changing **font-weight, not font-size** (size is already fixed by
     cap-height). On clone-ui-2 the WHITE ratio was **1.14** at a 99.45 % block score — text
     was ~14 % too bold; dropping weights (600→500, 500→400, 700→600) took it to 1.05 and
     lifted every channel.
     **Trap: a raw on-pixel-count ratio over a FIXED crop window is invalid if the two
     texts don't occupy the same width within that window** — it conflates weight with
     width. On the invite-to-project-modal job, footer text visually looked bolder in the
     rebuild; a same-window raw count gave ratio 0.84 (backwards, and wrong), because the
     rebuild's text was simply ~10% narrower and didn't fill the same window as the
     source's. Fixed by (1) finding each image's OWN first/last ink column to get its true
     text extent, not a shared fixed window, and (2) computing ink DENSITY per unit area
     (`on_count / (width×height)`) instead of raw count. Density ratio came back 0.99 —
     weight was actually fine; only overall width differed (ordinary font-metric variance).
     **A visual "looks bolder" impression is not proof of a weight bug — measure density
     over each text's own true extent before touching font-weight**, the same way a
     heatmap's "looks doubled" is not proof of a position bug until corroborated (Rule 9).
   - **Best-translation IoU search** (`np.roll` the rebuild mask ±few px, maximise
     intersection/union) **per channel/region** to separate a real *offset* from thin-stroke
     noise. A **zero optimal shift with high IoU** (DARK/GREEN 0.966 at dx=dy=0) proves the
     geometry is aligned; **inconsistent per-region best shifts** (±3–6 px in *different*
     directions) are thin-stroke IoU noise, **not** a layout error — leave them alone.
   - **Know the JPEG-on-low-contrast floor:** thin light text on a *mid-tone* fill (white on
     mid-green) loses more pure pixels to JPEG softening than the same text on a dark bg, so
     its pixel-ratio floors ~1.4 even when visually identical. Don't chase it — that's the
     vector-vs-JPEG ceiling, not a defect.
7. **GEOMETRY-ONLY mode — mask the text out of the fill/silhouette channels.** Text glyphs
   punch anti-aliased holes into the *shape* channels (white letters subtract from a dark or
   coloured fill), so a fine grid's fill/silhouette score is dominated by letterform AA, not by
   how well the **shapes** match. Add a `notext` flag: build a text mask = "on" in EITHER image
   (dilated ~2 px to swallow the halo), **exclude those pixels** from the fill/silhouette
   per-cell coverage (score each cell over its non-text pixels; skip cells that are mostly
   text/off-card — draw them grey), and drop the text channel. This is the honest
   structural-fidelity number and it **localises the last shape error** the coarse grid + text
   AA had buried. On clone-ui-2, `grid-compare.py 8 notext` lifted the fill channel 98.5→99.6 %
   and exposed a thin red outline on all four card corners ⇒ a real corner-radius error. **Then
   measure the radius the RIGHT way — least-squares circle-fit the corner edge profile `x(y)`
   (`x = R − √(R²−(R−y)²)`), NOT the tangent method, which under-reads ~15 % and had made me
   over-round the card twice.** The fit gave outer R 62.5→56 px, green 41→38.5 px (rms < 0.5 px,
   which also proves it's a circle, not a squircle). When the user asks to "exclude text" or
   questions why you keep quoting the coarse number, run this.
8. **OVERALL heatmap + edge-AGREEMENT overlay in ONE image — the most legible single
   diagnostic, but COLOUR EDGES BY AGREEMENT.** Fuse the views: (a) collapse all channels to
   ONE per-cell error map over a faded rebuild = *where* error concentrates; (b) trace the 1 px
   boundary of each region for both images and colour each boundary pixel **GREEN where source
   & rebuild edges coincide within TOL px, RED only where they genuinely diverge**. **Do NOT
   colour by which image (green=SRC/red=REB)** — that was the first instinct and it backfired:
   a *perfectly matched* build shows the red rebuild-edge drawn on top of the green source-edge
   everywhere, so it reads as "error everywhere" and the user asks *"why is it all red / why
   didn't you fix it?"* It isn't error; recolour by agreement so **red means a real divergence
   and nothing else** (match% = a headline number). Three traps that make the metric lie:
   (i) trace the **FILL** boundary — `close()` the text-glyph holes (white letters punch holes
   in dark|green) or you trace every letterform, not the card; (ii) **pad** the masks before
   any `np.roll` morphology — roll *wraps* at the crop border and corrupts the card's straight
   edges (read a false ~60 % vs true ~94 % match); (iii) trace the fill outline, not the
   shadow-inclusive silhouette (the soft drop-shadow paints a noisy double-line at the bottom
   corners). This view (`overlay-heatmap.py` → verify-18 + 4-corner
   verify-19) is what caught the last two real offsets there — a green-card top edge 2 px low
   and a status pill 5 px low — that the coverage heatmap had averaged into "99 %"; fixing them
   took geometry-only fill similarity 99.60 → 99.91 %. Reach for it when the user says a
   heatmap/overlay "seems like a good idea," or asks why a heatmap is red.

   **This diagnostic is not optional polish — treat it as part of "done" for any rebuild
   where corner-radius or padding/inset fidelity matters, not just when the block-grid score
   looks suspicious.** On the bank-balance-card job the block heatmaps scored 96%+ while a
   green inset card's corner was actually rendering as an ELLIPSE (a bare `%` `border-radius`
   on a non-square box resolves horizontal/vertical radii independently against width/height)
   and a button's corner-radius "fix" from an earlier pass had gone the WRONG direction —
   both invisible to the aggregate metric because the affected area is a small fraction of
   card area. Four verifier-construction traps surfaced building the overlay tool itself
   (fixed-point reference vs. a gradient surround; a row-adaptive reference crossing a
   neighbouring shape's own corner curve; `binary_fill_holes` vs. a hand-tuned
   `binary_closing` radius for text holes; circle-fitting a rounded-rect's full height
   including its flat side, which overestimates R by ~2×) — see `references/visual-web.md`'s
   "Cloning a static UI-icon card" section for the full writeup.

   **A fifth trap, found one layer up: the overlay itself can report a false "all green" if
   the underlying radius-fitting method wasn't calibrated first.** A pass here Kasa-fit one
   corner of the button cleanly and a mirror corner noisily, then shipped the clean-looking
   number without reconciling the disagreement — the "fix" was a regression, confirmed
   green by an overlay built on the same uncalibrated method. **Before trusting any new
   radius-measurement method's output, run it first on a shape with an independently-known
   correct radius (e.g. a corner whose CSS value is already well-established) and confirm
   it reads close — a method that hasn't been checked against a known answer has no
   business certifying an unknown one "green."**

**Soft-edge coverage — continuous, not binary.** For `inkFrac`, when an element sits within a few
levels of its background (a `#fff` card on `#f5f5f5` — a 10-level edge), a **binary** ink threshold
flips whole perimeter cells on 1 px of AA and manufactures a false ring. Use **continuous coverage**
— ramp the per-pixel ink `clip((d − lo)/(hi − lo), 0, 1)` over the edge transition, then average per
cell — so soft edges contribute proportionally. Keep saturated/sharp channels (accent colour) binary.

Why separate scores matter: on the fingerprint job, geometry sat at a flat ~95.6 % across
**every** frame (a structural offset) while timing was ~97 % — one number would have hidden
which to fix. See `references/visual-web.md` for the same section from the web-trap angle.

---

## Rule 2 — Validate your rasteriser against the REAL page before you trust the number.

You will usually score with an **offline renderer** (e.g. `rsvg-convert` of a reconstructed
SVG state) because it's scriptable over hundreds of frames. Before you believe a single
number from it, prove it matches what the user actually sees:

- Render **one** frame in the live page and diff it against the offline render. In a browser
  (chrome-devtools MCP): `svg → XMLSerializer → data-URI → Image → canvas → toDataURL`, then
  compare IoU to the offline PNG. Fingerprint: **IoU 0.994** — so the offline score is real,
  not a rasteriser artefact.
- If they disagree, your verifier is the bug (rules §4c: *your verifier can be the thing
  that's wrong*). Fix the proxy — do **not** "fix" the build to satisfy a lying verifier.

This rule is non-negotiable: an unvalidated proxy makes every downstream measurement
meaningless.

**chrome-devtools `take_screenshot` returns `devicePixelRatio`-scaled pixels, not CSS
pixels — resize before you crop.** On a second voice-recorder-card pass, a screenshot of a
736×736 CSS viewport came back as a 1472×1472 PNG (`devicePixelRatio:2`). Cropping it with
pixel offsets computed for the 736-wide source produced a wildly misaligned comparison and a
score of **41.74%** on a build that was actually ~98% correct — the composite screenshot
(source | rebuild side-by-side) made this obvious at a glance (the rebuild half showed the
card shifted down-right, corner nowhere near where it should be). **Fix: always resize any
screenshot-derived image to the reference's own pixel dimensions (e.g. `Image.resize((W,H),
LANCZOS)`) immediately after loading, before any pixel-coordinate crop.** This is a special
case of "your verifier can be the thing that's wrong" (rules §4c) — the 41.74% number felt
plausible enough (rebuilds often *are* rough on a first pass) that it could have triggered a
wasted round of "fixing" an already-correct build. When a fresh grid-compare score is far
worse than the screenshot looks by eye, check image dimensions before touching the build.

---

## Rule 2b — Measure the source's own geometry sub-pixel before you align anything.

The overlay is only as good as the source rectangle you paste the rebuild into. **Measuring that
rect with a hard colour threshold is a trap** when the element sits on a near-coloured background.

On the voice-recorder job the card is `#fff` (255) on a `#f5f5f5` (245) bg — a **10-level edge**.
A strict `>250`-on-all-channels test reported the card as **431×459**; sub-pixel **50 %-brightness
crossing** on the straight edges showed it is actually **460×460 SQUARE** — the threshold had cut
~15 px inside the true border. The rebuild had been built to the wrong size *and aspect* (1.065 vs
1.0) and scored against the wrong rect; that single mis-measurement was the **entire "perimeter ring"**
in the heatmap and capped overall at ~90 %. Fixing the rect + making the card square took 8 px overall
89.9 %→92.8 % and halved silhouette bad-cells (381→216).

**Rule:** find each reference element's bounds by the **sub-pixel 50 %-crossing** between the element
value and the background value (scan a straight edge, interpolate where brightness crosses the
midpoint), *not* by a hard threshold. Verify the aspect ratio explicitly — a "tall" card that's really
square will mis-register every feature inside it. A false perimeter ring in the heatmap is the tell.

## Rule 2c — A high circle-fit RMS means "not a circle," not "bad fit." Fit the superellipse exponent.

A Kasa least-squares **circle** fit on a rounded corner that's actually a squircle/superellipse
reports a large residual (5–7 px on a ~110 px radius) — that residual is signal, not fitting
noise. Re-running the same points through Rule 4's tangent/Kasa methods won't fix it because the
shape genuinely isn't a circle.

**Diagnostic → fix, in order:**
1. Extract corner boundary points the usual way (sub-pixel edge-crossing per row/column near the
   corner), but **stay clear of any interior content** near the corner (waveform bars, icons) —
   a naive left-to-right scan from `x=0` on a row that also contains unrelated ink will latch onto
   the WRONG crossing. Restrict rows/columns to a zone with no other content, or filter by expected
   x-range.
2. Kasa-fit a plain circle first. If RMS is small (<1 px) relative to the radius, it's a circle —
   stop. If RMS is large (several px), it's not.
3. **Solve for the superellipse exponent `n` per point**, then take the median: for each measured
   point `(x,y)` relative to the corner center `(cx,cy)` and known radius `R` (from the flat-run
   asymptote — see Rule 2b), compute `u=(cx-x)/R`, `v=(cy-y)/R`, then solve `u^n + v^n = 1` for `n`
   (`scipy.optimize.brentq(lambda n: u**n+v**n-1, 0.5, 15)`). Discard points near `u` or `v` ≈ 0 or 1
   (noisy at the extremes). A tight cluster of `n` values (voice-recorder-card: median 2.40, spread
   2.35–2.50 over 34 points) confirms a genuine, measurable superellipse — not fitting noise, which
   would scatter widely.
4. **Render it as a `clip-path` SVG path in `objectBoundingBox` units** (0–1 coordinate space, which
   auto-scales with the element's own box — no `cqw` self-reference footgun, see `visual-web.md`'s
   `cqw` section): walk each corner's quarter with `x=cx±|cosθ|^(2/n)·R, y=cy±|sinθ|^(2/n)·R` for
   `θ∈[0,π/2]`, ~14–16 segments per corner is enough to look smooth at typical card sizes. Precompute
   this once in Python/JS and bake the static path string into the CSS/SVG `<defs>` — don't recompute
   it at runtime unless the radius itself is a live control.

## Rule 3 — Diagnose the gap before touching the build. Offset vs shape vs timing.

When a score is below target, **measure where it comes from** — don't tweak parameters until
it looks better (rules §4 rule 5). Run these, in order:

1. **Total-area ratio** `reb_ink / src_ink` at a fully-drawn frame. ≈1.0 ⇒ stroke width is
   right; the gap is **position**, not thickness. Far from 1.0 ⇒ fix width first.
2. **Best-translation IoU search**: shift the rebuild by `dx,dy ∈ [−2,2]` (0.5 px steps) and
   find the IoU-maximising shift. A **nonzero** best shift = a **systematic offset bug**
   (fixable). Confirm with the **centroid delta** `(x̄_reb − x̄_src, ȳ_reb − ȳ_src)`.
3. **Per-cell worst map** (`np.maximum` of the diff across frames): a thin band on the moving
   draw-front = inherent ±1-frame timing (ignore); a **whole feature** flagged **away** from
   the front = a real geometry/timing error there.

Only after you know *which* layer is wrong do you change the build.

---

## Rule 4 — The fidelity levers, in order of payoff.

For a **stroke/vector rebuild of a traced raster**, these move the number the most
(measured on the fingerprint job, 96.4 % → 98.9 % overall):

1. **Pixel-center offset (+~1.3 pp).** `skimage.skeletonize` / `argwhere` return pixel
   **indices**; used directly as coordinates they shift the whole rebuild ~1 px (centroid Δ
   ≈ −1.0 x, −0.5 y vs source). Map every point `(y,x) → (x+0.5+bias, y+0.5+bias)` — pixel
   **centre** plus the source's measured ink bias (fingerprint: `+0.70, +0.60`). Find the
   bias by the offset sweep in Rule 3.
2. **Light vs heavy smoothing (+~1.4 pp — usually the biggest hidden loss).** A smoothing
   spline over a traced skeleton *denoises* but, set too strong, pulls the centreline **off**
   the source. Use a **light** spline (`splprep s ≈ 0.10·N`) + **dense** resample (~1 pt/3 px);
   the render's Catmull-Rom keeps it visually smooth anyway. `s ≈ 1.2·N` (a common first
   guess) capped geometry at 95.6 %; light lifted it to 98.7 %. Verify smoothness with one
   large mid-draw screenshot — no faceting.
   **The inverse holds when the traced shape is a large smooth designer curve** (a heart
   outline, a blob, a card silhouette): light smoothing keeps JPEG pixel wobble that reads
   as a rough/scalloped edge (donation-heart: mean segment turn 7.1°, user said "not smooth
   like original"). There, smooth heavily — BUT split the contour at its **cusps** first
   (uniform periodic smoothing eroded the heart's tip 6px at s=3·N): cut at each cusp,
   `splprep s≈0.8·N` per open segment with the cusp endpoints **weight-pinned** (w≈1000),
   rejoin. Quantify with the mean/p95 inter-segment turn angle (target ≲2°/3°) and confirm
   the smoothed extremes against an independent edge probe — the raw trace's extremes
   include the wobble, so "losing" 1–2px vs raw may be losing noise, not shape. Decide
   light-vs-heavy by what the TRUE shape is: noisy organic ridges → light; clean vector
   original → heavy with cusp protection.
3. **Width = ink-coverage-optimal *core*, not the geometric width (+~0.2 pp).** The
   distance-transform edge-to-edge width (10.77 px) over-covers vs the source's anti-aliased
   ink threshold; the best **render** width is a hair narrower (10.55). Find it by sweeping
   render width against the grid score, not by measuring geometry alone.
4. **Cap/join style is measurable.** Test `round` vs `butt` vs `square` against the source on
   an all-one-state frame. Fingerprint ends are round: `round` 98.9 % vs `butt` 97.0 %.

(Timing lever, if `state_sim` is the limiter: measure each feature's reveal window by an
**every-frame linear fit** of its state-fraction, solving for the true 0 %/100 % frames — a
coverage *threshold* like "start at 12 % red" makes the rebuild **lag**. See the fingerprint
`extract-ridges.py`.)

---

## Rule 4b — Non-deterministic / live-animation targets: score chrome + envelope, not the content pixels.

When the source is one frame of a **live, procedurally-generated** effect (a scrolling audio
waveform, a particle field, a live clock, a data stream) the exact content pixels are a **single
random draw** — your rebuild's draw will never match them, and it **shouldn't** (matching would mean
replaying the source, not rebuilding the effect). Don't let that noise mask the real, fixable errors:

1. **Split the frame into static chrome vs live content and score them apart** (extend Rule 1's
   ink/state split with regions). On the voice-recorder job: static chrome (card, buttons, playhead,
   timer *placement*) is a hard geometry target; the waveform band and the clock *value* are live.
   Report per-region so a low waveform-ink number doesn't hide a perfectly-fixable button offset.
2. **Score the content's ENVELOPE/state, not its exact pixels.** The waveform band's exact-bar ink
   sat ~80 % (irreducible) while its accent/coverage **state matched 98 %** — the right number to
   quote for a live band. Match the *generator's statistics* (burst vs silence duty, amplitude
   range) to the source's, then stop; a different random draw re-scoring ±1 % is proof you've hit
   the floor, not a regression to chase.
3. **Compare LIKE-FOR-LIKE state first** — this is a verifier bug waiting to happen (Rule 2 / rules
   §4c). The recorder's first score was 79 % purely because a **paused** rebuild (resume-disc icon,
   dim dot) was scored against a **recording** source (pause‖ icon, bright dot). Put the rebuild in
   the source's exact state before believing any number. It jumped to 83 % on the fix alone.
4. **The systematic offsets are still fixable — find them under the noise** with Rule 3's
   best-translation IoU + centroid on the *deterministic* masks (accent, silhouette). That surfaced
   the orange button sitting **14 px too low** (centroid dy=+14; −6 px shift lifted accent IoU
   0.67→0.78); raising it took overall 82.7 %→**90.8 %** — the biggest lever, invisible to the eye,
   found only by measuring. Live-content noise is the *ceiling*, not an excuse to skip diagnosis.

Extend `grid-compare.py` with a region split + per-mask centroid/IoU to cover this case.

## Rule 4c — Don't call red "AA" until you've measured it. Loop: fix → re-heatmap → repeat.

The inverse failure of Rule 5: declaring the residual "irreducible anti-aliasing" *before* measuring
each red region — it lets real, fixable errors hide behind a plausible excuse. On the voice-recorder
job I dismissed the heatmap's red bands as edge AA; the user pushed ("loop until 95 %+"), and measuring
each region turned up **real** differences worth +2.5 pp overall in two fixes:
- **card corner radius 48 → 100 px** (source was an iOS ~22 % squircle, not the ~10 % I'd built), and
- **stop-button fill `#f1f1f1` → `#f5f5f5`** (source button sits at the page-bg level; my darker grey
  lit a whole red block).

**Rule:** for every red cluster, measure the corresponding feature in the source vs the rebuild
(bbox, corner-radius insets, fill colour, position) and only label it AA once the *shape/colour numbers
match* and the residual is a 1 px skin. **True AA is a thin, uniform, symmetric outline; a thick block,
a whole feature, or a one-sided band is a real error.** Then loop: apply the fix, re-render the heatmap,
re-read it, repeat until the only red left is that thin edge skin. On this job the loop went
89.9 → 92.8 → 94.1 → **95.3 %**, one measured fix per pass.

## Rule 4d — A soft-ramp channel on a low-contrast design amplifies JPEG noise; probe worst cells numerically before chasing them.

The continuous-coverage ramp (Rule 1's soft-edge fix) has a flip side: when the design's own
contrast is small (a 252 card on a 243 page → 9 levels) and the ramp window is a few levels
wide (e.g. lo=2.5, hi=8), **±1–2 levels of JPEG noise moves per-pixel coverage by 0.2–0.4**,
so a fine grid reports dozens of "bad" cells that are 1-level differences. On the
donation-card job the 8px SIL channel held ~100 bad cells at the end; probing each cluster
(16px block means, src vs reb) showed diffs of 1–2 levels — the metric floor — while the
*real* errors found earlier (bg halo, pill width, wave colours) had all been ≥3-level
clusters. **Rule:** before treating a red cluster as a defect, print the raw block means of
both images at that cell; chase it only if the gap is ≥3 levels or geometric (Rule 4c's
thick-block test). Conversely, expect this ramp to make the harshest channel's headline
number plateau ~95% on low-contrast designs — report the block score with zero bad cells as
the honest headline, and the probe evidence as the ceiling justification.

## Rule 5 — Know the ceiling. Stop at "irreducible"; don't game the metric.

A clean vector stroke (uniform width, round caps, smooth spline) vs a source's **256-colour
anti-aliased GIF** pixels has an **irreducible** grid-pixel gap of ~1 % — the frame-0
geometry alone caps near ~98.9 %. Closing it further would mean **pixel-copying the source**,
which is a replay, not a rebuild. When you're within ~1 % and the residual bad cells sit only
on anti-aliased edges / the moving draw-front:

- **Report the honest number** (e.g. "98.9 %, ceiling ~99 %"), not a rounded-up claim.
- **Do NOT** overfit — tuning the *metric's* thresholds, cherry-picking frames, or adding
  per-vertex width hacks to squeeze the last 0.1 % is gaming, and it usually regresses the
  visual. Fidelity to the source beats fidelity to the score.

---

## Reproducible tooling shape (copy this structure)

Two committed scripts in `result/`, both self-contained (locate the source via a relative
path, no dead scratchpad paths — that was a real regression to fix):

- **`extract-ridges.py`** (or `extract-*.py`): source → geometry + timing data → the block
  baked into the deliverable. Encodes Rule 4 (pixel-center, light smoothing, core width).
- **`grid-compare.py`**: coalesce the source → reproduce the deliverable's render per frame
  (validated per Rule 2) → grid-score per Rule 1 → print `INK / STATE / OVERALL %` + bad
  cells. Run it from the repo; it is the fidelity proof.

Verification artefacts to save (rules §4 rule 4): `verify-NN-source-vs-rebuild.png` (source
row over rebuild row at matched frames), `verify-NN-grid-compare.png` (the heatmap),
`verify-NN-smooth.png` (a large mid-state frame proving no faceting).

## Rule 6 — bbox by largest-connected-component, and crop-then-resize each image to its OWN bbox (never stretch a whole canvas)

Two capture/scoring traps found on a static UI-modal clone (invite-to-project-modal job),
both silent (no error, just a wrong-looking heatmap):

1. **A global min/max non-background scan is corrupted by anything else non-bg on the
   canvas** — a browser's reserved scrollbar gutter (Chrome for Testing renders a classic,
   non-overlay scrollbar even when content overflows by only a few px) sits far from the
   card but still gets swept into `xs.min()/xs.max()`, inflating the measured bbox by
   hundreds of px. **Fix: label connected components (`scipy.ndimage.label`) and take the
   bbox of the LARGEST one.** Robust regardless of stray artefacts anywhere else on the canvas.
2. **Never force-resize one canvas onto the other's total dimensions before comparing** —
   if the rebuild's rendered page is a different total height than the reference screenshot
   (common: the reference is a tight crop, the rebuild page has different body padding),
   `Image.resize(src_im.size)` **stretches** the rebuild vertically/horizontally, which
   inflates the measured card bbox and desyncs every internal feature the further it is
   from the top-left corner (shows up as a full-height red rim on the far edge that gets
   worse toward the bottom — a false "everything's misaligned" signal). **Fix: crop EACH
   image to its OWN measured bbox first** (with a small shared margin), **then resize the
   rebuild crop onto the source crop's exact pixel size.** This scores the two cards "at the
   same normalized frame" per Rule 1, and reports the raw bbox width/height delta as a
   separate, explicit number (e.g. "+1.1% w, +2.0% h") instead of hiding it inside a
   smeared-looking heatmap.

## Rule 7 — capturing the live page: `fullPage:true` + rescale-by-width-ratio, don't trust `resize_page`

`resize_page` can silently fail to actually resize the browser window (already documented in
`visual-web.md`'s chrome-devtools §6 for the "Restore window to normal state" case) — on this
job it left `window.innerHeight` unchanged across three separate resize attempts. If the
page's total content height exceeds that fixed viewport height, a **plain viewport
screenshot silently CROPS the bottom of the card off** — the grid-compare bbox then reports
a short, wrong card height with no error or warning.

**Fix:** always capture verification screenshots with `take_screenshot(fullPage:true)`
regardless of viewport size, then rescale to CSS pixels by the **width** ratio only
(`scale = target_css_width / raw_px_width; new_h = round(raw_h * scale)`) — never assume the
raw screenshot's aspect ratio matches a fixed target canvas, and never stretch height
independently (see Rule 6.2). `devicePixelRatio` scaling (Rule 2) and viewport-height
clipping are two separate failure modes; `fullPage:true` only fixes the second one.

## Rule 8 — a low-contrast edge hides its true shape from a normal-viewing screenshot; contrast-stretch it before judging corner radius, border position, or shadow shape

When an element's fill and its background are close in luminance (a white ~255 pill on a
near-white ~246-254 card/panel — a 1-9 level edge, the same low-contrast case Rule 1's
soft-edge-coverage section scores around), **a screenshot viewed normally cannot show you
the element's true edge geometry** — the eye and a normal image viewer both perceive "it
looks rounded/looks fine" while the actual curve, radius, or straight-run structure is
invisible in that few-level gradient. On the invite-to-project-modal job, a pill built with
`border-radius:999px` (full stadium) looked indistinguishable from the source's actual
`border-radius:~12px` (a modest rounded rectangle) in every normal screenshot — until the
region was contrast-stretched.

**Method:** crop the corner region tightly, then remap its narrow real luminance range to
the full 0-255 range: `stretched = clip((v - lo) / (hi - lo), 0, 1) * 255`, where `lo`/`hi`
bracket the measured actual fill/background levels (sample them first, don't guess — e.g.
`lo=244, hi=249` for a 246-vs-255 edge). This turns an imperceptible few-level anti-aliased
gradient into a stark black/white silhouette that reveals the true edge shape immediately.
Apply it to BOTH the source and the rebuild crop (same `lo`/`hi`) and view them side by
side — a rebuild with the wrong radius will visibly show a different curve-vs-straight-run
profile once stretched, even though both looked "the same rounded pill" at normal contrast.

**Diagnostic tell to look for once stretched:** scan the stretched edge for a **constant-x
(or constant-y) straight run** before the curve starts. Any straight run at all means the
shape is a rounded RECTANGLE (radius < half the shorter dimension) — a TRUE stadium/full
pill has NO straight run, the curve spans the entire height/width. Measure
`radius ≈ (dimension − straight_run_length) / 2` directly from the stretched pixels rather
than guessing a round-number radius. Check this on every pill/button/chip in the deliverable
once one is found wrong — `border-radius:999px` (or any hardcoded stadium/full-round value)
used reflexively "because it looks like a pill" is exactly the kind of default that produces
this bug, and it is easy to apply the same wrong default to every rounded element in a
design system, not just the one that got caught (this job had FOUR separate elements
using the same wrong 999px default, all fixed together once the pattern was recognized).

**Why the grid-pixel-compare score won't catch this on its own:** like the icon-topology
trap above, a corner-radius error changes only a handful of pixels at the very corner —
the aggregate score barely moves whether the radius is right or wrong (a real measured
example: 95.52%→95.52%, no material change, on a job where the radius was DEFINITELY wrong
before and DEFINITELY right after). Contrast-stretched visual comparison, not the heatmap
percentage, is the correct verification tool for this class of low-contrast shape defect.

**Run it on the WHOLE card first, not just the one element already suspected.** The first
pass of this rule only re-verified the single pill a user had flagged — reasonable as a
targeted check, but it means any OTHER low-contrast shape bug elsewhere goes unchecked.
Asked "why only a block, why not the full page," building one 3-panel comparison
(source | rebuild | diff-heatmap) over the ENTIRE card at once found a second, unrelated,
more consequential bug in the same job: an asymmetric internal panel gap (`margin:16px 0`
on a divider whose gap above should have been ~24px, below correctly ~16px) that had never
been directly measured. **Rule: contrast-stretch the whole card in one pass whenever you
reach for this technique at all** — the per-element version is for confirming a specific
fix, the full-page version is the actual audit.

**A second diagnostic signature to look for in the full-page diff, distinct from the
corner-radius "thick red block" tell: GHOSTING/DOUBLING of a text run**, i.e. the same
glyphs appearing to render twice at slightly different vertical (or horizontal) positions
in the diff, rather than a single flat solid-red smear. Every text run shows AS red under
this diff (even a correct rebuild's text mismatches the source's JPEG-antialiased glyphs
pixel-for-pixel), so flat red text is baseline noise and not informative on its own — but
a **doubled/ghosted** appearance means the text sits at two distinct positions, which is a
real, measurable vertical (or horizontal) offset, not just AA noise. This is what caught
the panel-gap bug: the URL-input placeholder and "Copy" button text specifically showed
this doubling while every other text run in the same screenshot showed normal flat red.
Measure the ink band (row-scan for dark pixels) of the doubled text in source vs. rebuild,
card-top-relative, to quantify the real offset once spotted — then trace the offset back
to its root layout cause (a margin/padding one or more levels up the DOM, per the
root-cause-vs-downstream-compensation lesson) rather than nudging the text's own element.

## Rule 9 — a contrast-stretch heatmap can itself be wrong: a too-narrow stretch window amplifies JPEG noise into fake "doubling." Corroborate at normal contrast before trusting it.

Rule 8's contrast stretch is diagnostic, not a verdict. On the invite-to-project-modal job,
a heatmap built with `lo=244, hi=251` (a 7-level window) showed clear "doubled glyph"
patterns on role-pill text and footer text — read at face value, this looked like a real,
unfixed positional bug (and prompted real fix attempts). Widening the window (240-255,
230-255) did NOT remove the pattern. The actual cause: amplifying a 7-15 level window on a
JPEG's near-flat light-gray fill (~248 on a ~255 card — the exact low-contrast surface
Rule 8 targets) doesn't just reveal geometry, it also blows up ordinary **JPEG DCT
block-quantization noise** into a busy static pattern that a human eye mis-reads as
doubled/offset content.

**The check that catches this:** crop the SAME region from source and rebuild with NO
processing at all (no stretch, no resize) and view them at normal contrast, side by side.
If that comparison is clean — correctly positioned, no visible doubling — but the
stretched heatmap shows a defect, **the heatmap is wrong, not the build.** On this job,
directly comparing unprocessed crops of a role pill and two member rows (which the
stretched heatmap had flagged as clearly broken) showed both were already correctly fixed;
the "doubling" was 100% a tool artifact.

**Rule:** never treat a contrast-stretched finding as final on its own. Before spending
another cycle "fixing" what a stretched heatmap shows, corroborate at normal, unprocessed
contrast first. Reach for a WIDER stretch window as a first response, but don't assume
widening fixes it — as here, the noise can persist across a wide range of windows, in
which case the real fix is to stop trusting the stretched view for that specific region
and rely on the unprocessed side-by-side (or a direct ink-band/edge measurement, per the
earlier rules) instead. This is a second, more specific instance of rules.md §4c ("your
verifier can be the thing that's wrong") — and notably, it recurred WITHIN the same job
that had already documented the general lesson once, for a different tool. Writing the
general principle down once is not sufficient insurance against re-triggering a new,
specific instance of it; re-verify the verifier every time a new diagnostic technique is
introduced, not just the first time.

**Sharpened further, same job, next round: the corroborating "normal contrast" check is
ALSO not self-certifying.** Having just found the heatmap gave a false positive (fake
doubling from JPEG noise), it's tempting to treat "I checked at normal contrast and it
looked fine" as case-closed — but a quick glance at a proof crop, taken specifically to
confirm a conclusion already reached ("the heatmap was wrong, build is fine"), is prone to
the exact same shallow-look failure as trusting the heatmap uncritically in the first
place. On this job, a first "normal contrast, looks the same" pass on a role-pill crop
missed a real, separate, visible width difference (the rebuild pill was noticeably
narrower — less padding after the chevron) sitting right there in the same image, because
the check was run to confirm "no doubling," not to independently ask "is everything about
these two crops actually the same." Asked to look again, specifically and critically
(not just re-glance), the width defect was immediately obvious. **Rule: when corroborating
a heatmap finding against an unprocessed crop, scrutinize the crop for ITS OWN sake —
size, position, proportion, spacing, everything — not just for the one specific artifact
(e.g. "doubling") you're trying to rule out.** A confirmation check aimed at one narrow
question will only ever answer that narrow question; it will silently pass real defects
of every other kind sitting in the same frame.

## Rule 10 — a red region in a heatmap can have MULTIPLE independent causes; finding one does not clear the region

This is the root pattern behind Rule 9's two near-misses on this same job, stated directly
because it recurred even after being partially documented: a heatmap flags a *symptom*
(this region disagrees), not a *diagnosis* (here is the one bug). On the
invite-to-project-modal job, the role-pill region was flagged once, in one look at
`verify-11`, with the correct initial diagnosis written down at the time — "a real size
**or** position mismatch," naming BOTH candidate causes explicitly. What actually happened
next: a position bug was found and fixed (real, confirmed), and the region was then treated
as resolved WITHOUT separately re-checking the size hypothesis that had been named in the
very same sentence. Later, a second pass re-opened the region for a different question
(is the "doubling" real or a heatmap artifact?), resolved THAT question, and again marked
the region "fine" without re-checking size. The width bug survived two separate
investigations of the same flagged region because each investigation was scoped to
confirming or refuting only the specific hypothesis it set out to test, not to exhaustively
clearing the element.

**Rule:** when a heatmap (or any diff) flags a region, and multiple candidate causes are
plausible (position, size, color, radius, border, content), do not stop once ONE candidate
is confirmed and fixed. Explicitly re-examine the SAME region against every OTHER named
candidate before marking it resolved — treat your own first-pass diagnosis as a checklist,
not a hypothesis you can retire after confirming its first item. Concretely: after fixing
position, re-measure size against the source's own target BEFORE moving to the next
region. After ruling out a false-positive artifact, re-run whatever direct measurement
would answer the ORIGINAL other-named hypothesis, don't just conclude "not the artifact I
checked, therefore fine." The cost of skipping this is compounding: each skipped check
becomes a defect that survives into the shipped deliverable, invisible until someone else
looks at the same crop with fresh eyes and asks "does this really look the same to you?"
