---
metadata:
  version: "1.0.0"
---

# Clone Rules — Reverse-Engineering Methodology (general)

> Domain-agnostic playbook for any reverse-engineering job,
> whether the target is a visual effect, an API, a binary, a file format, a
> network protocol, an algorithm, a build artefact, a database schema, or
> something else. Distilled from concrete jobs; the *why* in each rule is the
> mistake that taught it.
>
> Domain-specific recipes (web/visual, binary, protocol, etc.) live in
> `references/<domain>.md` and are referenced from here when relevant.

---

## 0. Mindset and phases

Every reverse-engineering job has three phases. Do them in order; never
collapse them.

1. **Understand** — analyse the references and the artefact's behaviour
   *before* writing code or specs. Build a verification matrix (§1).
2. **Build** — produce the deliverable. Pick the demo/proof shape that
   matches the artefact (§2). Match the source's math/protocol/spec; don't
   paraphrase (§3).
3. **Prove** — verify the deliverable against the references, with
   reproducible artefacts (§4). "Code ran" is not "artefact works."

If you find yourself coding before the matrix exists, stop. If you find
yourself declaring done before §4 is finished, stop.

> *"don't think it easy as you do, should be thinking level hard before do
> it, and verify step by step"* — what the user had to tell me when I
> conflated phases.

### 0-DONE. Never feel done until EVERY rule of EVERY applicable skill has run

**Done is a checklist you executed, not a feeling — and a good metric is never permission
to stop.** You are not done when the result *looks* right or a summary number is high
(98 % similarity, green tests, a clean screenshot). Those are *inputs* to the decision,
never the decision. You are done only when **every mandated step in every skill you loaded
(`rules.md` and the domain `references/<domain>.md`) has actually executed and produced its
artifact on disk.**

Before you write the word "done", re-open the skills you read at the start and tick each
rule off against a **real artifact**, not a memory of intending to do it. If any is missing
— the heatmap wasn't rendered, the hostile probe wasn't run, a scored channel is absent, the
`file://` open wasn't tested, a variant of the family wasn't built — you are **not done, you
are *code-complete*** (§9), which is a different and lesser state. Say which rules you have
NOT yet satisfied instead of declaring done.

**Why this rule has to be explicit:** the aggregate metric's *job* is to make you feel
finished; the mandated verification step's *job* is to argue with it. So the pull is always
to skip the step that argues. This is exactly how the grid-compare **heatmap got skipped
across multiple jobs** — the high number felt like completion — *even after the lesson was
already written in prose*. Prose you must remember is prose you will skip under the
"it looks done" pull. Therefore: (a) treat *"have I run every rule?"* as a **hard gate**, and
(b) **where a tool can enforce a rule, make it refuse to emit the result without the
artifact** (e.g. a compare script that won't print a similarity number unless it also wrote
the heatmap). Enforce, don't rely on remembering.

### 0a. "Understand" means atom-level — not "well enough to start"

The Understand phase is **not** complete when you feel confident enough to begin
building. It is complete when you can answer **every observable question** about the
source **without looking at it**, at the finest granularity the domain allows.

**Completion criterion:** If any row of the §1 matrix still says "assume", "probably",
"likely", or "standard" — you have not finished. Those cells are unanswered questions
disguised as answers. Each one will produce a user redirect when the guess is wrong.

**The failure mode this prevents:** On the 3D-globe job, every user redirect traced
back to one cause — moving to Build while holding unverified assumptions:
- "the land is 3D" ✓ (correct inference) — but NOT "what *kind* of 3D" ✗ (needed
  limb-silhouette pixel measurement → 2 redirects before finding blurred-displacement blobs)
- "it has drag controls" ✓ — but NOT "drag rotates on which axes?" ✗ (needed to
  test Y-axis drag in the source → shipped horizontal-only, user redirect)
- "clicking a city highlights it" ✓ — but NOT "does it also rotate the globe?" ✗
  (needed to watch the source during a city click → shipped non-navigating, user redirect)

None of these required exotic tools — they required *asking the question* and
*measuring the answer from the source before coding*.

**Atom-level analysis by target type:**

| Domain | Atoms to measure before coding |
|--------|-------------------------------|
| 3D globe / sphere | Land geometry type (flat / cliff / rounded blob) from limb silhouette crop; every interaction axis (X drag, Y drag, click-to-navigate, auto-spin); exact pixel colors for ocean, land, background, coastal shadow; city pin type/size/pulse; text tracking/weight; animation speed measured from video |
| CSS/WebGL visual effect | Every material parameter (opacity, blend mode, colour, roughness); every animation axis and timing; probe backgrounds it's visible on; whether hover-gated or always-on |
| API / protocol | Every field, every status code, every edge-case response, auth scheme, pagination convention |
| File format | Magic bytes, every chunk type, every flag, checksum algorithm, null semantics |

**The test:** Close the source. Write down a complete description of every visual/behavioral atom. Re-open the source and diff. Any gap is a remaining Understand debt — go measure it before starting Build.

---

---

## 1. Reference analysis — verification matrix

For every reference (image, spec, captured trace, sample file, recorded
session, prior implementation, etc.), enumerate every observable feature
the deliverable must reproduce.

| Feature | Exact property in the reference | Plan in my build | Verified? (artefact) |
|---------|----------------------------------|------------------|---------------------|

Examples of "feature" by target type:

| Target type        | Feature examples                                                              |
|--------------------|-------------------------------------------------------------------------------|
| Visual / UI        | exact colour, exact spacing, active-state highlight shape, refraction at rim  |
| API / endpoint     | request shape, response shape, status-code map, pagination convention, auth   |
| Protocol / wire    | framing, length encoding, byte order, sequence/ack semantics, retry behaviour |
| File format        | magic bytes, chunk layout, checksum algorithm, extension semantics            |
| Algorithm          | input domain, output domain, edge-case outputs, complexity / timing signature |
| Binary             | entry point, syscalls used, strings table, dynamic imports, anti-debug tricks |
| Schema / DB        | tables, FK graph, NULL semantics, soft-delete pattern, audit columns          |
| Build artefact     | bundle splits, polyfill set, source-map fidelity, dead-code shape             |

**Every cell in the "Exact property" column must be a measurement, not an assumption.**
Words like "standard", "probably", "assume", or "typical" in that column are
unanswered questions — go measure them. The 3D-globe job had "raised 3D land" as a row
but the property column said "3D" without specifying *blob vs cliff vs flat-bump* — that
gap cost two user redirects. A row is not filled until the property is a number, a pixel
sample, a measured timing, or a direct observation from the source.

**Don't skip rows that look obvious.** Obvious-looking rows are where
mistakes hide. On the first Liquid-Glass pass I skipped "active tab has a
filled pill background highlight" because it was "just a colour change" — it
wasn't; it was a pill.

If the artefact implies behaviour (physics, parsing rules, race conditions,
timing windows), state the underlying *spec* or *math* in the matrix and
budget time for it. Approximations look fine on forgiving inputs and break
on hostile ones — see §4.

**Enumerate the whole variant family — don't ship a "representative subset."**
When the target is *one of a family* — card rarities, message/opcode types,
API endpoints, file-format versions, error codes, theme variants — list the
**complete** set from the source first (read the directory / enum / switch /
manifest), then either implement all of them or *explicitly state in the
deliverable* which you deferred and why. A partial set reads to the user as
"broken / incomplete," not "a tasteful sample." The holographic-card job
shipped 6 of ~20 rarity recipes and took **two** user redirects
("missing effect on drop list … again") before the list felt complete — pure
avoidable churn, because the full recipe list was one `ls` away the whole
time. Coverage of a known finite set is not a judgement call; count it.

---

## 2. Demo / proof shape — match the artefact

Wrong shape = wrong job. Pick the shape from the artefact type, not from
what's easiest to build or screenshot.

| Artefact type                   | Right proof shape                                                                                  |
|---------------------------------|----------------------------------------------------------------------------------------------------|
| Layout / static composition     | Faithful rebuild that diffs visually against the reference                                         |
| Visual effect / material        | Playground: one artefact + live parameter controls + multiple probe backgrounds                    |
| Algorithm / pure function       | Test harness over golden inputs/outputs, including known-hostile cases                             |
| Protocol / wire format          | Recorded-fixture decoder + round-trip re-encoder; assert byte-for-byte equality                    |
| File format                     | Parser + serializer + round-trip on a corpus including malformed and edge-case files               |
| API / undocumented endpoint     | REPL + recorded fixtures; idempotency, pagination, auth, rate-limit boundaries each in their tests |
| Binary / executable             | Behaviour trace (syscalls / network / FS) + symbol map + reproduced behaviour as a test            |
| Database / schema               | ER diagram + migration generator + queries reproducing observed business rules                     |
| Build artefact / minified code  | Unminified reconstruction + behaviour tests verifying public API parity                            |
| Hardware / firmware / embedded  | I/O trace + reconstructed state machine + simulator that replays the trace                         |
| ML model behaviour              | Input-perturbation probe matrix + invariants asserted over sample inputs                           |

If you find yourself building "three scenes to showcase" instead of one
provable artefact, you're building a portfolio piece. Stop. The Liquid Glass
job spent a full iteration on this mistake.

---

### 2a. Match the given source first — enhancements are not part of the job

The job is to match *the reference you were given*, exactly. Anything the
reference doesn't show — a dark-mode palette, an extra breakpoint, a state
never captured in the screenshot — is a self-assigned enhancement, not a
requirement, even if it seems like an obvious nice-to-have.

Do not add it proactively, and never interleave it with core-fidelity work.
Every hour spent designing/verifying an unrequested extra is an hour not
spent catching the topology, position, and color bugs that are sitting in
the one image you were actually asked to clone — on the invite-modal job,
dark-mode support was built and re-verified after nearly every fix for many
rounds, while real defects in the light-mode clone (icon topology, corner
radius, footer icon, role-pill color) went unnoticed in the very crops being
used to check something else. If you want to add an enhancement, finish and
fully verify the core clone against the source first, then ask, then treat
it as a separate pass with its own verification — don't fold it into the
main loop.

This is a scope rule, not a ban: `references/visual-web.md` still documents the
`prefers-color-scheme` specificity trap and its checklist item, both
conditional on *the user or the source already calling for it* — that
stands. What changes is the default: unrequested extras wait.

---

## 3. Match the source — transcribe the math, don't paraphrase

When the user (or your own research) points to a source — a paper, an RFC, a
reference implementation, a blog post — read it the way you'd read a spec,
not the way you'd read an article. Transcribe the formulas, the byte
layouts, the state-machine transitions, the algorithm. Naming a technique
("Snell's law", "SHA-256", "Fletcher-32", "CRC-32C") is not implementing it.

Heuristic: if the source has math or pseudocode, your implementation should
contain the same math or pseudocode (rewritten in your language), and your
RESEARCH.md should cite the section/line. If you can't point at the line you
implemented, you paraphrased — and paraphrases drift.

Liquid Glass example: first pass implemented refraction as
`bezel·(n−1)·dh` — an approximation. The user pointed to kube.io which used
true vector-form Snell's law. The fix was to re-fetch kube.io, transcribe
the math, and replace the approximation. Approximations look right on
forgiving inputs and wrong on demanding ones.

---

## 4. Verification — "ran" is not "works"

This is the most expensive lesson in this folder. By artefact type, "ran
without error" can hide a silent failure of the actual artefact:

| Artefact          | "Ran" means…                  | What you still have to prove                            |
|-------------------|-------------------------------|---------------------------------------------------------|
| Visual effect     | page loaded, no console error | the *effect* is visible against a hostile background    |
| API client        | got 200                       | response parsed correctly, edge fields preserved        |
| Decoder           | produced output bytes         | output bytes match the spec/reference for every fixture |
| Parser            | didn't throw                  | round-trip equality, malformed inputs rejected cleanly  |
| Schema migration  | ran without error             | data preserved, FKs intact, rollback works              |
| Binary repro      | program started               | observable behaviour matches the original on probe inputs|
| Algorithm port    | tests pass on happy path      | tests pass on edge / adversarial inputs the original handles |

Rules that apply across all of them:

1. **Pick a probe input that exposes silent failures.** It should be
   *hostile* to the artefact: for a refraction effect, a high-contrast grid;
   for an algorithm, an adversarial input (empty, single element, max size,
   pathological pattern); for a parser, a corrupted-but-recoverable file;
   for an API, a rate-limit / time-zone / pagination edge case; for a
   protocol decoder, a real captured packet with fragmentation. *Avoid
   forgiving inputs* — they hide bugs because every result looks plausible.

2. **Sweep extremes.** For every parameter or variable the artefact takes,
   exercise its boundaries (min, max, zero, negative, empty, huge, null) and
   confirm the output *changes appropriately*. If min and max produce the
   same output, the variable isn't wired — or has no effect on the current
   path.

3. **Isolate the failing layer via a parallel pathway.** When the effect
   doesn't show, render / run / decode via a *different* pipeline and
   compare. For Liquid Glass, applying the same SVG filter as `filter:` on
   a debug `<div>` proved the filter math was fine and isolated the bug to
   the `backdrop-filter` integration. For a binary repro, run side-by-side
   with the original on the same input and diff. For a decoder, compare
   against a reference decoder on the same fixture.

4. **Save numbered verification artefacts.** Screenshots, captured traces,
   hex diffs, query results — whatever the artefact's medium is — saved as
   `verify-NN-<short-name>.<ext>` in the result folder. They are the audit
   trail. They catch you lying to yourself.

5. **When the user says "compare to X," actually compare to X.** Don't
   tweak parameters until it looks close. Re-fetch X, transcribe what makes
   it correct, match it, then verify.

6. **When a fix changes the deliverable's geometry/behaviour, regenerate every
   prior verification artefact that shows the changed area — don't leave old
   ones sitting next to new ones.** A numbered `verify-NN-*` file is implicitly
   claimed as "this is what the current deliverable looks like." If a later fix
   invalidates it (a corner radius changed, a colour changed, a layout shifted)
   and the old file stays on disk untouched, a future reader (the user, or the
   next agent) can't tell which artefacts reflect the current state and which
   are fossils from a superseded version — the user has to notice the
   inconsistency themselves and ask. On the bank-balance-card job, fixing two
   corner-radius bugs left `verify-02` through `verify-07` (full comparison,
   edge crops, mobile/wide hostile probes) showing the OLD, wrong shapes even
   though `verify-01` and the new `verify-08*` overlays were current — a
   silent trap the user had to catch and flag before it got fixed. **Rule:**
   after any fix, grep/scan the result folder for every prior artefact whose
   crop or viewport includes the changed region, and either regenerate it
   against the corrected build or delete it — never leave a stale artefact
   as if it were still authoritative. Artefacts documented as an intentional
   before/after pair (e.g. "before the font-size fix") are the one exception —
   label those explicitly in RESEARCH.md so they read as deliberate history,
   not an oversight.

---

## 4a. Source fidelity vs. user intent — they diverge, and the user wins

This distinction burned a full iteration on the depth-sculpt job:

- **Source fidelity**: reproduce what the video shows. The "Pyramid" card held an
  **octahedron** (square bipyramid); the "Diamond" card held a **frustum** (truncated
  pyramid). That is what the source artist chose for aesthetic/branding reasons.
- **User intent**: the user sees a card labelled "Pyramid" and expects the shape inside
  to look like a pyramid. They see "Diamond" and expect a diamond gem.

When the user says "pyramid but not pyramid / diamond not like diamond," they are NOT
asking for better source-fidelity — they are correcting the intent layer. Source fidelity
is a constraint only inside the matrix rows the user has not over-ridden. Once the user
explicitly wants something different, the source is reference material, not law.

**Rule:** At the start of every job, ask (or infer from context) whether the brief is
"match the source exactly" or "deliver the effect the source represents." If you
can't tell, default to "match the source" — but when the user redirects, update the
brief and re-derive the matrix rows that are now user-driven.

Trap variant: **art names ≠ geometry names.** "Pyramid", "Diamond", "Sphere" in a
design tweet mean "I named this card Pyramid" — not "this mesh is a pyramid." Always
verify the actual topology from collapse-state + top-down frames (see
`references/from-video.md` §2 geometry pass), not from the artwork's label.

---

## 4b. Two-mode UX: auto-demo vs. hover-interactive

A recorded auto-demo on social media shows one mode: shapes animate, cards sway,
the scene looks alive without interaction. When you rebuild it as an interactive
deliverable, the user will also want a *hover* mode: card flat at rest, solid hidden,
solid pops up on mouse-enter. These are architecturally separate:

| Aspect | Auto-demo mode | Hover-interactive mode |
|---|---|---|
| Extrude driver | cosine loop (time-based) | `hovering ? 1 : 0` ease |
| Card tilt driver | BASE tilt + idle orbit | pointer only; ease to 0 at rest |
| Shape at rest | cycling (0→1→0) | invisible (p≈0) |
| Shape on hover | N/A | pops up, card tilts to cursor |

Wire both modes from the start with a single toggle (the "Auto" button). Share the
tilt/pointer/raycast logic; only branch `p` and base tilt. Don't try to add the hover
mode as a post-hoc flag to the auto loop — they diverge enough to warrant separate
`if (S.auto) { … } else { … }` branches inside `update()`.

---

## 4c. Verify with the artefact's own units — and don't trust your first verifier

Two lessons from the fingerprint job, both triggered by a user asking "did the comparison
show a problem, and did you fix it?":

- **Render the rebuild in the source's own coordinate frame** so comparison is a *direct
  overlay* — no scale/crop/translate step to introduce (or hide) alignment error. On the
  fingerprint job the demo was switched to the original 800×600 frame (SVG viewBox = full
  source frame, box = 800×600 at 1:1); a screenshot then drops straight onto any source frame
  under one shared grid. A cropped/rescaled preview box makes every comparison do alignment
  math first — the user flagged this ("working box should be the same W/H as the original").
- **A block/grid comparison beats a per-pixel diff for "is my rebuild faithful?"** Overlay an
  N-cell grid on the source and the rebuild (at the same time/state) and compare per-cell
  coverage metrics separately for *structure* (geometry) and *state* (animation phase / colour).
  It tolerates sub-pixel shifts that make a raw pixel-diff unreadable, and it **localises**
  where and when the rebuild drifts. This caught a timing lag the eye had missed.
- **Your verifier can be the thing that's wrong.** The grid diff flagged apparent
  direction errors; chasing them, two *verification* bugs produced false alarms: (1) comparing
  direction **labels** across two different path-ordering functions ("10/17 flipped" was pure
  label convention — BFS-farthest ordering picks either endpoint as "A"); (2) a **bbox**
  red-centroid that **bled in a neighbouring feature** and mislocated the draw-start tip.
  When a verifier reports a surprising defect, sanity-check the verifier in the artefact's own
  units (absolute coordinates; the feature's own pixels only) before "fixing" the build. The
  real defect here was a *timing* lag (measured start threshold too high + coarse sampling),
  fixed by a per-feature linear fit of the true 0→100 % window — not the imagined direction bug.
- **A PRIOR verification pass — your own or a sub-agent's — can also be the thing that's
  wrong; a rendered "all green" overlay is not proof.** On the bank-balance-card job, a
  sub-agent built a Rule-8 edge-agreement overlay, got green everywhere, and declared a
  button corner-radius "fixed." The user pushed back ("always verify with original source,
  not own style"); independent re-measurement showed the "fix" was itself a regression — the
  sub-agent had Kasa-fit one corner cleanly (rms 0.09) while noting its OWN fit on the
  mirror corner was noisy (rms 5.2), and shipped the cleaner-looking number without
  reconciling why they disagreed. **Two symmetric corners of the same shape disagreeing is a
  signature of a contaminated measurement (bad window/reference), not shape asymmetry** —
  go find the contamination, don't pick the cleaner fit. The general fix: before trusting
  ANY new measurement method's output on an unknown shape, first run it on a shape whose
  correct value is already independently established and confirm it reads close — a method
  that hasn't been calibrated against a known answer has no business producing a new one.
  Re-derive from the actual source pixels yourself when a claim of "verified" matters,
  rather than accepting a previous pass's rendered proof at face value.

- **Declaring done after sorting heatmap red into "acceptable" by eye, without measuring
  most of it, is the exact failure §0-DONE describes — it will happen even after you've
  written the rule down.** On the invite-to-project-modal job, a 94.73% score was reported
  as done with several visible red clusters mentally filed as "minor/AA" without measuring
  them. Directly asked "did you skip fixing the heatmap errors," going back and actually
  measuring every remaining cluster found **four real, fixable bugs** the aggregate score
  had been hiding: a header block sitting 16px too high (masked by a compensating fix one
  level down — see the root-cause-vs-downstream-compensation trap in `visual-web.md`), a
  native `<select>` sized to its widest option instead of the selected one, a button 20%
  too tall from a rough crop-based height estimate nobody re-checked with sub-pixel
  precision, and a `position:absolute` close button that never moved when the header fix
  shifted the layout around it. None of these were subtle — each was a real, visible defect
  once actually looked at. **The tell that should have triggered a re-check on its own:**
  several heatmap cells were solid, saturated red (not the thin pale edge-skin Rule 4c
  describes as the honest floor) sitting on top of substantial, non-text UI chrome (a whole
  pill, a whole button) — that shape/color/size signature, not the aggregate percentage, is
  what should prompt "measure this specific cell" before writing "done." A percentage
  improving after a fix (94.73%→95.53% here) is confirmation the fix was real, not the
  measure of whether more clusters remain unmeasured.

## 4d. Never write a file from an expression that also reads it

`open(f,"w").write(... open(f).read() ...)` **truncates `f` to 0 bytes before the read runs**:
Python evaluates `open(f,"w")` (which truncates) before evaluating the `.write()` argument that
reads `f`. The fingerprint `index.html` was silently blanked this way and only caught when the
browser reported Quirks Mode (empty file → no DOCTYPE). **Always read into a variable first,
then open for write:** `s=open(f).read(); ... ; open(f,"w").write(s2)`. After any
programmatic in-place file edit, assert the result is non-empty and re-open the artefact to
confirm it still loads.

## 5. Iteration philosophy — one rung per redirect

Liquid Glass took **five user redirects**, each driven by a concrete
observable shortcoming. Each round moved the artefact *one rung* up the
fidelity ladder:

> wrong shape → working effect on forgiving probe → working on hostile probe →
> live-parameter playground → physics-grade match → user-supplied inputs

Lessons that apply to any domain:

- Don't try to solve all imagined future objections in one shot. That
  produces over-engineered code and *hides* the gaps that actually matter to
  the user.
- Ship a version that is provably correct for the *current* requirement.
  Show it. Take the feedback. Move one rung.
- The rung you're on is whichever the most *hostile* probe input you can
  throw at the artefact can survive.

Pre-emptively re-reading the previous round's verification artefacts before
shipping the next one catches partial regressions before the user sees them.

---

## 6. Knowledge discipline — propose lessons, never write them yourself

Never edit these clone files during a job: an installed plugin is replaced on update, so the
edit would be lost. When you learn something durable, say what you would add and to which file
(cross-cutting technique or trap → `clone/rules.md`, domain-specific trap →
`clone/references/<domain>.md`), then wait. Edit only once the user explicitly asks for it.

---

## 6b. Domain-skill lookup before first edit

Before writing any code, read the domain sub-skill (§7) that matches the
current job. Hard problems (physics formulas, filter pipelines, API quirks)
that were already solved in a prior job should already be distilled there —
that's the point of keeping lessons in the skill file instead of leaving
them buried in a one-off result.

*Why this rule exists:* On the html-in-canvas job, the exact same Snell's law
displacement map + SVG filter pipeline had already been solved in a prior job,
but the technique hadn't been promoted into the domain skill yet. Three wrong
implementations were written before the user had to point at the earlier
solution directly.

**How to apply:** At the start of every job, read the matching domain skill
file in full before touching the deliverable. If you solve something reusable
that isn't in the skill file yet, propose it before declaring the job done (§6).

---

## 6c. Formula validation before coding

When writing a mathematical mapping (displacement map, distortion formula, shader,
transform), verify the formula satisfies its **boundary constraints** algebraically
before generating any pixel:

| Effect type | Required boundary behaviour |
|-------------|----------------------------|
| Convex lens / glass sphere | disp(r=0) = 0, disp(r=1) = 0, peak at r ∈ (0,1) |
| Barrel distortion | disp(r=0) = 0, disp increases toward r=1 |
| Pincushion | disp(r=0) = 0, disp increases toward r=1 (opposite direction) |
| SVG filter neutral | channel = 128 maps to 0 displacement |

*Why this rule exists:* On html-in-canvas, three consecutive displacement map
formulas all had the wrong boundary behaviour and were only caught after visual
inspection. The barrel formula `rv = 127.5×(1−r²·nx)` peaks at r=1 (wrong for a
convex lens). The glass-sphere formula `disp = −A·(1−r²)·n` is zero at BOTH r=0
and r=1 with a peak at r=1/√3 — fine for a sphere but not for a magnifier that
should be strongest at the centre. Catching this algebraically takes 30 seconds
and avoids an entire iteration.

---

## 6d. Physics simulation — verify force direction and magnitude before running

When implementing a physics simulation (cloth, particles, rigid body, fluid), two errors that look correct in code but produce wrong or invisible output:

### 1. Force direction sign relative to the camera

A force in the wrong axis direction can make the simulation appear static. The effect moves, but in a direction that is visually subtle from the camera's viewpoint.

**Example (html-in-canvas-v2):** Wind applied in −Z pushed the cloth away from the camera. From a camera at z=9.5 looking toward z=0, cloth moving from z=0 to z=−0.9 appears as only ~8% foreshortening — nearly invisible. Reversing to +Z immediately produced the dramatic sail-billow the source showed.

**Rule:** Before writing the first physics step, trace each force component through the scene coordinate system and ask: "What does this look like from the camera?" For each axis:
- Does the camera face +Z or −Z? Motion in +Z toward the camera is large on screen; −Z away from it is small.
- Is X left or right in screen space? A −X force that moves objects behind the left pin has no visible effect; the same force from behind the right pin does.

Draw a tiny coordinate-system sketch of the scene (or write it as a comment) before coding forces.

### 2. Force magnitude vs dt² scaling

Verlet integration applies force as a position delta: `x += vx + F * dt²`. With a fixed timestep of `dt = 1/180 s`, `dt² ≈ 3×10⁻⁵`. A force of magnitude 5 produces a position delta of `1.5×10⁻⁴` per step — imperceptible. Terminal velocity (where damping balances force) ≈ `F*dt²/(1−DAMPING)`. For DAMPING=0.985 and dt=1/180: terminal_v = `F / (0.015 × 32400)` ≈ `F / 486` units/step.

**Rule:** Before running, estimate the required terminal displacement speed (`target_metres_per_second / 60 fps` in units/frame), solve for `F = terminal_v_per_step × 486`, and confirm the number is in your force formula. If the required F > 100 and your formula says `F = 5`, you need a multiplier.

| dt (fixed) | dt² | Required F for 1 unit/s at DAMPING=0.985 |
|---|---|---|
| 1/60 | 2.8×10⁻⁴ | ~59 |
| 1/120 | 6.9×10⁻⁵ | ~238 |
| 1/180 | 3.1×10⁻⁵ | ~486 × (1/substeps) |

*Why this matters:* On html-in-canvas-v2, `S.wind * 5` produced near-zero visible movement. `S.wind * 14` (slider range 0–3, so effective max = 42 m/s²) produced the dramatic cloth deformation matching the source within 4–6 seconds.

---

## 6e. Animation loops — clamp `dt`, never trust the raw frame delta

Any `requestAnimationFrame` loop that advances state by `dt = (ts - lastTs) / 1000` will
occasionally see a large `dt` — a backgrounded tab, a throttled/minimized window, or (while
testing via an automation tool) a gap between two separate tool calls during which the page
kept running in real time. An unclamped `dt` turns one such gap into a visible glitch: a
recording timer that should read "+2s" after two real seconds instead jumps ahead by tens of
seconds, a physics step explodes, a scroll position teleports.

**Rule:** clamp every derived `dt` to a sane per-frame ceiling before using it —
`dt = Math.min(dt, 0.1)` (100 ms ≈ 6 frames at 60fps) is enough to absorb normal jitter while
making a multi-second gap advance the animation by at most that ceiling instead of the full
gap. Apply the clamp *after* updating `lastTs = ts` (so the next frame's delta is correct) and
*before* using `dt` in any state update. This is cheap insurance — always include it, don't
wait for a glitch to reveal the missing clamp.

---

## 6f. macOS `screencapture`: always window-capture, never full-screen-capture

When a verification step needs a screenshot of a real native app (anything not reachable
via chrome-devtools MCP), a full-screen capture (`screencapture -x file.png`) captures **every
window on screen**, including unrelated ones that can carry sensitive operator information
(account email, org name, billing/plan details, other in-progress work) with no warning and
no way to know until you look at the result. This happened on the invite-to-project-modal
job: a full-screen capture meant to verify a native-app render also captured a background
window showing the operator's account/usage panel.

**Rule:** get the target window's id first and pass it to `-l` —
`WINID=$(osascript -e 'tell application "X" to id of front window'); screencapture -o -l"$WINID" out.png`
(the `-o` omits the window shadow). If a full-screen capture happens anyway (wrong tool,
habit, whatever), **delete it immediately** without inspecting/using it further and redo the
capture windowed — don't keep a stray full-screen shot around "just in case," even
temporarily, since it's the one artefact type in this workflow that can leak information
never meant to be part of the deliverable.

---

## 6g. One instrument, applied identically to source and rebuild

Every comparison is only as good as the *sameness* of how you measured both sides. Three
ways this went wrong on the liquid-glass-menu job, each of which produced a confident
number that was simply false:

- **A target table and its verification measured at different thresholds.** The measured
  source ink boxes came from a `L<130` pass; the verification used `L<110`. Every text run
  therefore reported "≈7 px too narrow" — a phantom error that survived *two* rounds of
  rewriting the letter-spacing solver before I re-measured both sides at one threshold and
  it vanished. **Write the threshold (and window, and channel) down next to the target
  values, and re-derive the targets whenever you change it.**
- **A threshold that sits inside the background's own value range.** Ink measured at
  `L<110` on a glass pill whose interior is `L≈112` reported an icon as 86×94 px; it is
  76×64. Pick the threshold per substrate from its own 50 %-crossing.
- **An instrument that sees a different feature in each image.** A "blob silhouette"
  measured by local-variance segmentation latched onto the flat card in one image and the
  glass in the other; a diff-mask bbox latched onto faint shadow halo. Both were fixed by
  choosing an instrument that is *robust* (minimum run length, low percentile of per-row
  minima) and then running the identical code on both sides — including deriving each
  side's reference from *its own* baseline frame, not from the source's.

**Rule:** before believing any delta, ask "would this instrument report zero if I fed it
the same image twice, and does it see the same feature in both?" If you cannot answer yes,
fix the instrument before you touch the build (§4c).

---

## 6h. A model fitted offline is for *understanding*; re-fit the shipped parameters against the rendered artefact

Fitting the source's material offline (a Gaussian + affine colour map) gave σ ≈ 70 px with
a good residual — genuinely useful for understanding what the material *does*. Transplanted
into the delivery substrate it was **wrong**, because the substrate's `blur()` is not a
Gaussian at that radius (see `references/visual-web.md`). The shipped value, re-fitted by
rendering the real page and comparing to the source, was 25 px.

**Rule:** an offline fit answers "what is the source doing?". It never answers "what
parameter should I ship?" — that requires closing the loop through the actual renderer.
Budget a calibration pass that *renders* candidate parameter sets and scores them against
the source, and report the shipped values, not the fitted ones.

**Corollary — when two honest metrics disagree, choose by what a viewer sees, and say so.**
Here the panel's colour RMSE kept improving with more blur while the *structural* dissolve
of the backdrop got worse. I shipped the structural choice (a legible backdrop through the
glass is a visible defect; ~1 point of RMSE is not) and wrote the trade-off and both
numbers into the research doc. Silently optimising the number that flatters the build is
the failure mode.

---

## 6i. Never keep a fix — or write down its cause — until you have seen it move the number

A change was made to the deliverable, with an explanatory comment naming the mechanism,
on the strength of a single A/B in which the "after" case had been contaminated by stale
page state from a previous test in the same session. Re-testing the shipped build with and
without the change showed it was a **complete no-op** (identical to 0.01), and the comment
asserted a cause that does not exist. It was removed rather than shipped.

**Rule:** a fix earns its place only when you have re-measured *the build you are shipping*
with and without it. And the explanation you write in a comment or a doc is a **claim**
subject to the same bar as the fix — a plausible mechanism that happens to sit next to a
real improvement is the easiest kind of wrong thing to leave behind for the next reader.
When A/B-ing inside one long session, reload between cases (or use a fresh page) so no
earlier mutation survives into the next measurement.

---

## 6j. Parameter sweeps: drive them from Python, not shell word-splitting

A calibration loop `for cfg in "0.45 0.20 0.45" …; do set -- $cfg; sed … $1 …` silently wrote
`rgb(255 255 255 / 0.45 0.20 0.45)` and `rgb(255 255 255 / )` into the stylesheet: zsh (the
default shell here) does not word-split unquoted variables. The invalid colours made the glass
fully transparent and the sweep reported a plausible, wrong optimum. **Rule:** run sweeps from a
small Python driver that edits the file, renders, and scores; after any scripted edit, grep the
edited value back before trusting the measurement it produced.

## 7. Domain sub-skills

When the target's domain matches one below, also read the domain skill
*before* the first edit. These contain domain-specific traps that would
otherwise burn an iteration each.

| Domain              | Sub-skill                                                                                       |
|---------------------|-------------------------------------------------------------------------------------------------|
| Web / visual / CSS  | [`references/visual-web.md`](references/visual-web.md) — SVG filter region traps, backdrop-filter order, transcribing all recipe override blocks, maskless/generic substrate, chrome-devtools MCP patterns (settle-wait, cursor-mutates-form), file-picker test workaround; **HUD canvas text spacing trap** (no manual spaces — use `ctx.letterSpacing`); **face opacity ≥ 80% for solid 3D**; **hitbox in non-rotating parent group**; **camera framing TILT_BUF for tilted cards**; **browser form-state caching resets test state across reloads**; **glass/lens effects: use `backdrop-filter` not foreignObject canvas**; **SVG host must NOT have overflow:hidden+zero size**; **"opens upward" panel: flex-direction:column-reverse**; **SVG filter isolation test before wiring to complex element**; **Verlet cloth: wind +Z toward camera for sail billow; ×14 multiplier for dt=1/180; DynamicDrawUsage; computeVertexNormals every frame; DoubleSide for fold-over**; **Three.js r159 colour: `CanvasTexture.colorSpace = SRGBColorSpace` or colours wash out; calibrate by pixel-sampling render vs source, not by eye**; **raised terrain/clay globe: blurred displacementMap for rounded blobs + same map as bumpMap (displacement doesn't recompute normals); emissiveMap for saturated regions ambient would desaturate**; **canvas multi-polygon: fill() per-poly inside the loop (single fill after beginPath-per-poly fills only the last)**; **antimeridian polygon crossing: guard with `moveTo` when `\|x−prevX\| > W/2`**; **sphere ring artifact: pixel-sample color canvas at suspect latitude FIRST (20–30 x positions) — 70%+ same blend = antimeridian; variable = shadow blur bleeding**; **interactive globe mandatory axes: vertical drag (rotation.x ±1.2), city click→spring-nav rotation.y = π/2−(lng+180)·π/180**; **coastal shadowBlur ≤ 4 on 2048-wide equirectangular**; **"flat" mock bg is rarely flat — sample rings at multiple radii; bake a low-res mean-pooled field when parametric shadow/glow models fail the heatmap**; **stadium pill: only the mid-height row is full-width — never edge-measure inside the caps**; **liquid depth shading = stacked translucent shifted copies of the surface path, blurred, clipped (linearGradient can't bend with the curve)**; **pin static text with per-run textLength, UNPIN for live strings (a "$0" in a "$12,000"-pinned slot renders giant)**; **`backdrop-filter: blur()` is NOT a Gaussian above ~25–30 px in Chromium — past that the sharp backdrop comes BACK; stacking/nesting is worse; calibrate against the rendered page and score BOTH colour RMSE and residual backdrop structure**; **a glass layer nested in a wrapper div filters nothing — make it a sibling of what it must filter**; **knock the drop shadow out under a glass panel or it blurs its own shadow and goes dark**; **inset rim strokes (a centred stroke measures the box oversize by half its width per edge)**; **never threshold ink at a value inside the glass's own brightness range**; **font-robust text: canvas metrics for the baseline (+~0.075 em ink fix), DOM advance for the width pin, element in the DOM before placing**; **CORRECTED: `column-reverse` puts the FIRST DOM child at the visual bottom — keep the toggle last in DOM with `order:-1`**; **a constant same-sign offset on every feature = the stage transform origin**; **fitting a procedural 3D scene to a still: camera from road/curb widths, inverse-project screen anchors to world boxes, wireframe overlay on the contrast-stretched source** |
| Video / screen-cap  | [`references/from-video.md`](references/from-video.md) — frames-first method: Swift+AVFoundation extraction (no ffmpeg), contact-sheet timeline pass, exact pixel-colour sampling, HUD number decoding, recorded-demo→interactive rebuild; **for a 3D solid on a tilting surface use a real WebGL scene (three.js), BASE_PITCH ≥ 20°**; **animation period measured from timeline (not guessed)**; **art names ≠ geometry names — verify by collapse state + top-down frame**; **source fidelity vs. user intent (§4a)**; **auto-demo + hover-interactive two-mode UX (§4b)**; **on Linux just `apt-get install ffmpeg` — the Swift recipe is macOS-only; Chrome-for-Testing has no linux-arm64 build, extract an arm64 Chromium from the Playwright docker image**; **fit ONE SPRING PER MEASURED CHANNEL — centre-y and half-height had different curves and sharing one put the shape 90 px off**; **fit springs WITH initial velocity (RMS 0.104 → 0.014); branch for ζ ≥ 1**; **decide metaball-union vs single-deforming-primitive from the extreme frames — the button here was consumed, not unioned**; **a diff-vs-closed mask cannot see a boundary lying over a same-coloured region, and shadow halo drags its bbox**; **a harness that seeds an animation phase must FREEZE it or every frame you score is the settled state** |
| Rebuild ⇄ source fidelity | [`references/grid-pixel-compare.md`](references/grid-pixel-compare.md) — **read whenever the user says "compare to the source" / "make it N % like the original."** Rules: score fidelity, never eyeball it; compare **block-by-block** (N-cell grid) not per-pixel; score **geometry (ink) vs state (accent) separately**; **validate the offline rasteriser vs the real page (IoU) before trusting the number** (rules §4c); diagnose **offset vs shape vs timing** (area-ratio, best-translation IoU search, centroid Δ, per-cell worst map) before touching the build; fidelity levers in payoff order (**pixel-center offset > light-vs-heavy smoothing > core-width > cap-style**); **know the ~1 % irreducible ceiling (vector stroke vs anti-aliased GIF) and don't game the metric**; ship reproducible `extract-*.py` + `grid-compare.py` (no dead scratchpad paths) |
| *(more to come)*    | Add new sub-skills as new domains appear. Don't pre-create empty ones.                          |

When a domain shows up for the first time, complete the job, then propose a new
sub-skill from what surprised you (§6).

---

## 8. Demo controls — enumerate proactively, never wait to be asked

When the deliverable is an interactive demo (HTML, canvas, WebGL), controls are part of
the **definition of done**, not an afterthought. A user prompt like "add controls",
"add X style", or "add count control" is a **skill failure**, not a feature request.

Before writing the first line of demo code, list every dimension the user might want to
explore. For any animated/physics effect, that minimum set is:

| Axis | Control | Ship condition |
|---|---|---|
| Auto / pause | Checkbox | Always |
| Speed | Slider | Always if the effect moves |
| Element size | Slider | Always if size is meaningful |
| Motion variants | Segmented buttons | Whenever ≥2 distinct motion modes exist |
| Element count | `− N +` counter | Whenever the element is replicable |

**Motion variants are not optional.** If a moving element could follow a smooth
mathematical path OR behave with physics (bounce, spring, gravity), both modes belong in
the demo. Ship one mode = incomplete demo.

**Count controls are not optional.** If having 2 or more of the element is visually
meaningful, add the `− N +` counter from the start. It costs one panel row and
permanently removes the "can I have more?" redirect.

**UI affordances visible INSIDE the cloned artefact must work, not just render — but
wire the CONTROL, don't invent content behind it.** A tab bar, toggle, button, or
segmented control shown in the source screenshot reads as interactive — the user WILL
click it, and a dead affordance is a redirect ("tab is can't switch", donation-card
job). Wire the affordance's own state: hit areas, animated pill slide, active/inactive
label styles. **Do NOT fabricate content for states the source never shows** — on the
same job, a first pass built full invented Overview/Statistics views and the user
rejected it ("don't care about content of tab, just make it working as them feature");
the card body should simply keep showing the source view. Fabricated content is scope
the user didn't ask for and off-source by definition — add it only on explicit request.
Keep the **verified source state as the default on load** so fidelity scoring is
untouched.

The demo rules live in `references/demo.md`. The full controls pattern lives in `references/visual-web.md` §"Effect controls — what to
add proactively by effect type".

---

## 9. Deliverables checklist (any target)

Before declaring a reverse-engineering job done:

- [ ] Reference analysis documented — chosen techniques, bugs found and fixed,
      sources cited with the specific section/line each piece of
      math/protocol/format came from.
- [ ] The working deliverable, in whatever form suits the artefact (HTML for
      visual, CLI for parser, script + fixtures for protocol, etc.).
      Standalone, no sibling-project deps.
- [ ] Numbered verification artefacts (`verify-NN-<name>.<ext>`) proving the
      artefact works, including at least one hostile probe input.
- [ ] *Self-audit*: every row in the §1 verification matrix marked
      "verified" with the artefact that proves it.
- [ ] **No stale verification artefacts left behind a later fix (§4 rule 6).**
      If any fix changed geometry/behaviour after an artefact was generated,
      that artefact was regenerated or deleted — not left contradicting the
      current build. Exception: artefacts explicitly labelled in RESEARCH.md
      as an intentional before/after pair.
- [ ] Console / stderr / stdout clean of unexpected errors. Where errors are
      expected (e.g. malformed-input rejection tests), document why.
- [ ] New cross-cutting or domain-specific lessons proposed to the user (§6), not
      written into the skill files.
- [ ] **Every rule of every skill I loaded actually ran (§0-DONE).** Re-opened
      `rules.md` and the domain `references/<domain>.md`; ticked each mandated step
      against a real artifact — not "I meant to." Named any rule still unmet
      instead of declaring done.

If any of those is missing, you're not done — you're *code complete*, which
is a different thing.
