# Sub-skill — Reverse-engineering from a video / screen recording

> Complement to the general `rules.md`. Read it when the target is a `.mp4` /
> `.mov` / `.webm` / GIF screen-capture of an effect or UI (often a
> `ssstwitter.com_*.mp4` / X / dribbble clip) and the deliverable is a rebuild.

The job is **frames first, code later**. A video hides its detail in motion;
you must freeze it, measure it, and map its timeline before the §1 matrix can
exist. Treat the recording as the spec.

---

## 1. Extracting frames — and getting a browser to verify in

**Branch on the platform first.**

- **Linux / container:** just `sudo apt-get install -y ffmpeg`, then
  `ffmpeg -v error -i clip.mp4 -vsync 0 frames/f%03d.png` for every frame and
  `ffprobe -v error -show_format -show_streams` for the true fps / size / frame count.
  Do not port the Swift recipe here.
- **macOS:** `ffmpeg`/`ffprobe` are usually **not installed** and `pip install opencv/av`
  is slow/unreliable. macOS ships Swift + AVFoundation — compile a tiny extractor
  instead. (`brew install ffmpeg` also works but is heavyweight.)

**Getting a browser to verify in, on Linux arm64** — this cost real time on the
liquid-glass-menu job. Chrome for Testing has **no linux-arm64 build**:
`npx puppeteer browsers install chrome` cheerfully downloads the **x86-64** binary into a
`linux_arm-*` directory and it dies with `cannot execute binary file: Exec format error`.
Check the ELF machine field before blaming anything else — `head -c20 chrome | od -An -tx1`,
byte 18 is `3e` for x86-64 and `b7` for aarch64. Playwright's own CDN
(`cdn.playwright.dev`) may also be firewalled. What works: pull the official image and
copy the browser out, then drive it with the locally pip-installed Playwright:

```bash
docker pull mcr.microsoft.com/playwright/python:v1.56.0-noble
cid=$(docker create mcr.microsoft.com/playwright/python:v1.56.0-noble true)
docker cp "$cid":/ms-playwright/chromium-1194 ~/.cache/ms-playwright/
```
```python
pw.chromium.launch(executable_path=".../chromium-1194/chrome-linux/chrome")
```

(That image ships the *browsers* but **not** the Python `playwright` package.) Make the
capture script discover any local Chromium by glob and honour an env override, so it still
runs on the user's own machine.

- `AVAssetImageGenerator`, `appliesPreferredTrackTransform = true`,
  `requestedTimeToleranceBefore/After = .zero` for exact frames.
- Probe `duration`, `naturalSize`, `nominalFrameRate` from the track.
- Loop `t` over the duration at an interval; `copyCGImage(at:)` →
  `NSBitmapImageRep` → PNG.

Working extractor + helper tools were written to `/tmp/*.swift` for the depth
-sculpt job (extract / crop+upscale / pixel-sample / contact-sheet). They are
~30 lines each; re-create them, don't hunt for the old binaries.

**`swiftc` linking AppKit/AVFoundation is slow on first compile (tens of
seconds).** Don't assume it hung. (And nothing on a normal Mac path triggers a
GUI CLT-install dialog — the tools are already there.)

---

## 2. The four measurement passes

1. **Timeline pass** — extract at 0.5–1.0 s, downscale (`sips -Z 360`), tile
   into a **contact sheet** (a 20-line Swift/NSImage montage). One image shows
   the *whole* animation: phases, what's in/out of phase, loop length, which
   element is active when. This is the cheapest way to understand motion.
2. **Geometry pass** — crop the region of interest at full res and upscale
   (`crop x y w h outW`). Read shape topology, vertex/edge structure, font.
   **Disambiguate 3D topology from extreme frames, not a single mid-pose:**
   a tilted translucent solid is genuinely ambiguous in one frame. Use (a) the
   **collapsed / zero-state** frame and (b) a **top-down / axis-aligned** frame.
   On the depth-sculpt job the "Pyramid" card was an **octahedron** not a
   pyramid (its collapse went to a *point* and the mid-frame was *symmetric*
   top/bottom), and the "Diamond" card was a **frustum** not a ziggurat (its
   top-down frame was simply *two nested squares*). I shipped the wrong solids
   twice — and a contact-sheet crop with fixed coordinates *missed the shapes
   entirely* because the cards drift as they tilt. Lesson: read full frames for
   geometry, and trust the collapse-state + top-down frames over any single
   3/4 view. Card/feature **names describe the artwork, not the geometry** —
   verify the mesh, don't infer it from the label ("Pyramid"/"Diamond").
3. **Colour pass** — sample exact pixels (`NSBitmapImageRep.colorAt(x:y:)`),
   not your eyes. Sample **over the real background** the element sits on —
   a translucent fill reads totally different over a lit vs dark substrate
   (the depth-sculpt shape measured `#4F555B` over a lit card but its true
   colour was `#0A494D`).
4. **HUD/text pass** — read any on-screen numbers across frames; they often
   reveal the underlying parameter (the `COORDINATES:` readout was literally
   the shape's base-square corners, collapsing to a single point = the
   extrude=0 state). Re-derive the parameter, don't transcribe the digits.

Save the handful of frames you reasoned from into `result/ref/` as the audit
trail (the source `.mp4` stays in `source-ref/`).

---

## 3. Recorded auto-demo → interactive rebuild

These clips are almost always a **scripted auto-demo** (a fake cursor, a timed
build loop). Don't reproduce the script — reproduce the *mechanism* and make it
**interactive** (pointer-driven) with an **idle animation** that mimics the
clip's motion when untouched. That is the correct "playground" proof shape for
a material/effect (rules §2) and satisfies this project's demo rule (effect +
controls, no landing page). Cards/elements that animate **out of phase** in the
clip → drive them from one clock with a per-element phase offset.

---

## 4. 3D solid on a tilting surface — use a real WebGL scene (three.js)

For an effect that is *a 3D solid sitting on a tilting card/panel*, build the
**whole card in one WebGL scene** (three.js). Do **not** fake it with a
CSS-`transform`ed HTML panel + a separately-projected canvas overlay — that was
the first attempt on the depth-sculpt job and it took a user redirect ("tilt not
following physics … object pops up only on mouse enter") to undo. The two failure
modes that a real scene removes for free:

- **Glue.** A CSS-tilted flat element and a canvas drawn with its own projection
  never share a projection, so the solid visibly shears away from the panel.
  Self-perspective (`transform: perspective() rotateX rotateY`) + a matched
  `D = perspective` in the JS *can* be reconciled, but the bookkeeping
  (y-down vs y-up, parent-vs-self perspective occlusion) is a trap. In three.js
  the solid is just a **child of the tilted card `Group`** — one `PerspectiveCamera`,
  one rotation, automatically glued, with correct foreshortening = "physics".
- **Always-3D, not hover-gated.** Give every card a **constant 3/4 base
  orientation** (e.g. pitch 14° / yaw 12°) applied at all times, and **floor**
  any extrude/scale loop (`p` min ≈0.3) so the solid never collapses to nothing
  or sits face-on (apex-toward-camera reads as flat). Otherwise it only "appears"
  when a hover happens to tilt it. Verify with auto-loop **and** idle **both off
  and no pointer** — the object must still read as 3D.

three.js recipe that worked: rounded-rect `Shape`→`ExtrudeGeometry` plate with a
dark `MeshStandardMaterial` (+ a generated equirect `environment`) so the **sheen
sweeps physically** as it tilts; HUD text on a `CanvasTexture` plane on the card
face; the solid as `Mesh` (translucent, `depthWrite:false`) + `LineSegments`
from `EdgesGeometry` + `Points` for vertices; soft radial `CanvasTexture` sprite
for the contact shadow. Footprint corners → tilt quaternion → weak-perspective →
the on-card `COORDINATES` HUD (collapses to a point when the extrude floors out).
**Vendor the library** so the deliverable stays standalone/offline — a library
is fine; a *sibling project* is not (`rules.md` §9). **Use a UMD/global build loaded
by a classic `<script>`, NOT an ES module + import-map** — see the file://
warning in `references/visual-web.md`. (Shipping three.js as an ES module made the
whole page blank on double-click; only `http://` worked. Fixed by vendoring
`three@0.159` UMD `three.min.js` + a classic script.)

A canvas-2D mini-pipeline (rotate → weak-perspective → painter's sort → Lambert
→ edges/dots) is still the right call for a *flat-on* shape with no tilting
substrate, or when WebGL is unavailable — but the moment the artefact tilts in
3D, reach for a real scene.

---

## 5. Animation period — measure from the timeline, don't guess

The cosine base frequency must match the source's actual cycle length. Method:

1. Note the timestamps at which a shape is near-**fully collapsed** across two
   separate cycles: e.g., Pyramid collapsed at t≈3 s and again at t≈15 s.
2. Period = 15 − 3 = 12 s → angular frequency ω = 2π/12 ≈ 0.52 rad/s.
3. In code: `p = (1 − cos(time * ω + phase)) / 2`.

**Don't** default to a round number (0.5, 1.0) and call it done. The depth-sculpt
first pass used 0.85 rad/s (≈7.4 s period) which was noticeably too fast vs the
source's 12 s.

The phase offset between two out-of-phase objects = π (exactly): confirm from a
frame where one is fully collapsed and the other is fully extended.

---

## 6. Art names ≠ geometry — always verify by collapse + top-down

**Confirmed on the depth-sculpt job:** the card titled "Pyramid" held an **octahedron**
(square bipyramid); the card titled "Diamond" held a **frustum** (truncated pyramid).
The artist used marketing names, not geometry names.

**However:** when the user says "pyramid but not pyramid," they want the shape to
LOOK like its name. Source fidelity only applies to rows in the matrix the user has
not over-ridden. See `rules.md §4a` for the full source-fidelity-vs-user-intent
rule.

Identification checklist for an unknown 3D shape in a video:
1. What does it collapse TO? → **point** = bipyramid or single pyramid. **flat square** = frustum or flat plate.
2. What does the TOP-DOWN frame show? → **two nested squares** = frustum. **single rotated square** = pyramid or bipyramid.
3. Is it symmetric top/bottom (mid-frame)? → YES = bipyramid (octahedron). NO = single pyramid or frustum.

---

## 7. Base tilt minimum for 3D solids to read as 3D

A 3D solid that extrudes along the card's Z axis (forward from the face) will look
**flat** when the card is nearly face-on (< 15° pitch). The Z-extent projects too
little into the screen plane to read as 3D depth.

**Minimum:** BASE_PITCH ≥ 20°, BASE_YAW ≥ 15° for the solid to always read 3D at
rest (without requiring a hover). Lower values produce the "flat X" artifact even at
full extension.

Rule of thumb: `BASE_PITCH ≈ maxTilt / 1.1`. With `maxTilt=22°`, `BASE_PITCH≈20°`.

---

## 8. Two-mode UX for a recorded auto-demo

When rebuilding a social-media auto-demo, plan for two modes from day one
(see `rules.md §4b`):

- **Auto (ON):** matches the source clip — shapes cycle on a timer, cards sway in idle
  orbit. Add a visible "Auto" toggle button so the user can pause/resume.
- **Hover (OFF):** interactive only — card sits flat, solid invisible at rest, pops up
  on mouse-enter, eases back on leave.

The hitbox for hover mode must be a **non-rotating plane** (see `references/visual-web.md`
"Raycasting / hitbox") so the interaction zone doesn't shrink as the card tilts.

---

## 9. Fitting the motion — one spring per measured channel, launched with velocity

Two findings from the liquid-glass-menu job that a single-spring model gets badly wrong.

### 9a. Different geometric channels can be on DIFFERENT springs

The morphing panel's **centre-y** and its **half-height** did not share a curve:

| t (ms) | 33 | 67 | 100 | 133 | 233 | 267 | 333 |
|---|---|---|---|---|---|---|---|
| centre-y progress | 0.71 | 1.11 | **1.34** | 1.31 | 1.08 | 1.02 | 0.98 |
| half-height progress | 0.37 | 0.60 | — | 0.80 | 1.03 | 1.02 | 1.01 |

The centre overshoots **33 %** while the height is nearly critically damped. Driving both
from one vertical spring (fitted to the centre series) put the blob's bottom edge **~90 px
too low** mid-flight. Fitting them separately took the mean bottom-edge error from
20.4 px to **4.9 px**.

**Rule:** measure each geometric channel (cx, cy, hw, hh, rotation, corner span) as its own
series and fit each independently. Merge channels only after checking their measured
progress curves actually coincide — cx and hw did here (0.37/0.28, 0.55/0.52, 0.89/0.89),
so one spring served both; cy and hh did not.

### 9b. Fit a spring **with initial velocity** — UI motion is a flick, not a release from rest

`x(t) = 1 − e^(−ζωt)·[cos(ω_d t) + ((ζω − v₀)/ω_d)·sin(ω_d t)]`

Adding `v₀` turned useless fits into excellent ones on the same data:

| channel | ζ | ω | v₀ | RMS (v₀ = 0) | RMS (with v₀) |
|---|---|---|---|---|---|
| centre-y | 0.613 | 17.30 | 25.78 | 0.104 | **0.0153** |
| half-height | 1.021 | 8.18 | 12.46 | — | **0.0286** |
| cx / hw | 0.765 | 19.46 | 7.36 | — | **0.0322** |

A from-rest spring cannot rise to 0.71 within the first frame; the real motion does. Also
**handle ζ ≥ 1** — a fitted channel came out at 1.021, where `sqrt(1−ζ²)` goes imaginary;
branch to the critically-damped form `1 − e^(−ωt)(1 + (ω−v₀)t)` rather than clamping ζ.

Report the residual honestly: the horizontal channel's left edge moves 195 px in the single
frame 67→100 ms and only 32 px in the next — a kink no single second-order spring
reproduces (a 44 px miss at that one frame). Left in, and written down, rather than papered
over with a hand-tuned keyframe table.

### 9c. Decide metaball-union vs single-deforming-primitive from the EXTREME frames

The obvious reading was "a blob grows out of the button, smooth-unioned with it via a gooey
neck" — the close frames show an unmistakable teardrop tapering back toward the button.
That reading was **wrong**. A 7× contrast-stretched crop across f091→f094 shows the button
**deform into a tilted ellipse and then vanish**: by f093 there is no separate disc
anywhere, and the blob's own top edge (85) is *below* where the button's was (13). The
button *becomes* the blob.

One superellipse with per-channel springs is both simpler and correct; the "goo" read comes
from the large vertical overshoot plus a near-circular corner mid-flight, not from a
smooth-union neck. This is §6's lesson generalised: **don't infer the mechanism from what
the motion looks like — verify it on the frames where the shape is most extreme** (here:
the frame right after the press, and the collapsed state).

### 9d. Two measurement traps that produced confidently wrong numbers

- **A diff-vs-closed mask cannot see a boundary that lies over a same-coloured region.**
  The panel over the grey card differs from it by ~4 levels, so the diff mask was tracking
  the blob's *content* (blurred menu text), not its silhouette — which is where the initial
  "the bottom overshoots past the frame edge" claim came from. Re-measuring the bottom edge
  by steepest-gradient tracking found it properly (MAD 0.01) and did confirm the overshoot
  — but for a different reason than first asserted.
- **Faint soft-shadow halo drags a mask's bbox tens of px.** `xs.min()` over a threshold-18
  diff mask put the blob's left edge at 381 when the real edge was 500 — a handful of
  ~20-level shadow pixels. Require a **minimum run length per row** and take a low
  percentile of the per-row minima, and run the identical rule on both images.

### 9e. A verification harness that seeds an animation phase must FREEZE it

`LGM.at(ms, dir)` set the phase time and drew that frame — then the page's own rAF loop
advanced it, so the screenshot 90 ms later showed the **settled** state. Every morph-frame
comparison was therefore against the wrong frame, and the rebuild looked ~10× too fast
(blob left edge 54 vs the source's 361 at 67 ms). The morph model was fine; the harness was
lying (§4c: your verifier can be the thing that's wrong).

**Rule:** the hook must set a hold flag that the animation loop checks and returns on, and
any real user gesture must clear it. After the fix the same comparison went from
mean |Δleft| 307 px to 16 px with **no change to the effect at all**.

---

## 10. Checklist additions (on top of rules §8 + visual-web)

- [ ] Contact sheet of the full timeline saved/looked at before coding.
- [ ] Exact colours sampled over the correct substrate (not eyeballed).
- [ ] On-screen numbers decoded into the real parameter.
- [ ] Animation period measured from video timeline (not guessed); phase offsets confirmed from a frame where both shapes are visible at known states.
- [ ] Shape topology verified via collapse state + top-down frame — NOT inferred from the card's art label.
- [ ] Source-fidelity vs. user-intent clarified before building: "match the source exactly" is different from "deliver the effect the names/labels imply."
- [ ] Rebuild has both **auto-demo** and **hover-interactive** modes; "Auto" toggle is prominently visible without opening the controls panel.
- [ ] Hitbox is a non-rotating plane in the parent group, NOT attached to the tilted mesh.
- [ ] Browser form-state reset script run before each test session (tiers=1, auto=ON, shape=both).
- [ ] Rebuild is interactive + idle-animated, not a re-enactment of the script.
- [ ] If the artefact is a 3D solid on a tilting surface: built in a real WebGL
      scene; BASE_PITCH ≥ 20° so solid reads 3D at rest; library vendored locally for standalone/offline.
- [ ] HUD canvas text verified against reference: no manual letter-spacing insertion; `ctx.letterSpacing` used for tracked subtitles; face colour = raw accent, opacity ≥ 80%.
- [ ] A few source frames copied to `result/ref/` as the audit trail.
- [ ] Frames extracted with the **platform-correct** tool (§1), and a browser actually
      available to render the rebuild in (check the ELF arch before debugging anything else).
- [ ] Each geometric channel fitted as its **own** spring, with initial velocity, and the
      per-frame envelope compared source-vs-rebuild **like for like** (each side diffed
      against its own baseline frame).
- [ ] The morph-frame harness **freezes** the phase it seeds — verified by re-measuring one
      frame twice with a delay between.
- [ ] Mechanism confirmed from the extreme frames (union vs single deforming primitive),
      not inferred from what the motion resembles.
- [ ] Anything the recording cannot show (backdrop hidden behind an always-present element)
      is declared as synthesised, and the plate keeps every real pixel exactly.
