---
title: "3D sign & product visualization: what I built so far"
uploadDate: "2026-12-03"
category: "3d-cad"
tags: ["FreeCAD", "Blender Cycles", "DXF", "QA gates", "Parametric CAD", "Retrospective"]
summary: "Six weeks of sign work: one spec.json drives CAD, cut-ready DXF, a technical PDF and GPU renders. The lessons are mostly about the bugs that passed every check."
cover: "/images/blog/3d-sign/cover-bakery-hero.webp"
coverAlt: "Pipeline render of a channel-letter bakery sign at golden hour (Blender Cycles, from a listing job)."
ogImage: "/images/blog/3d-sign/og.jpg"
---

# 3D sign & product visualization: what I built so far

Since late October 2026 I've been doing freelance 3D work for sign makers: channel-letter signs, metal logo signs, product mockups for an online sign seller. A client sends a reference image and some measurements. I send back photoreal renders for approval, a cut-ready DXF for the fabricator, and a dimensioned technical drawing.

This is the retrospective: what the pipeline looks like, what it measurably does, and the five lessons that cost me the most. Numbers below come from the pipeline's own QA reports and my project logs. The finished projects are on the [projects page](/projects).

![What one spec produces, from the same job: the render, the cut-ready DXF (face and back contours) and sheet 1 of the technical drawing](/images/blog/3d-sign/one-spec-three-deliverables.webp)

## The pipeline: one spec, four deliverables

The first job I did mostly by hand, and it went through six versions before one was approved. During the second I stopped making signs and started making a machine that makes signs. A new project is now one JSON file (this is the halo-lit job's real spec with the text and material strings replaced):

```json
{
  "prefix": "Project", "rev": "v2", "font": "BebasNeue-Regular.ttf",
  "rows": [{ "text": "UPPER LINE", "cap": 320, "track": 28 },
           { "text": "LOWER LINE", "cap": 200, "track": "justify" }],
  "row_gap": 110,
  "letter":   { "type": "halo", "depth": 100, "face_t": 3.0, "return_t": 1.27, "back_t": 4.5 },
  "standoff": { "len": 38, "dia": 16, "clearance": 3 },
  "raceway":  { "h": 50, "d": 30, "mode": "pins", "end_overhang": 40 },
  "mat": { "face": "...", "return": "...", "back": "...", "led": "..." }
}
```

and one command, `build.sh <project>`, runs the stages in order:

1. **CAD (FreeCAD, headless).** Each letter is a face plate, a return shell, a back and standoff pins, plus a raceway per row if the spec asks for one. Outputs: FCStd, STEP per part, STL for rendering, and a **geometry JSON**. The JSON is the only source the later stages read, so the DXF and the PDF can't drift away from the CAD.
2. **DXF + QA.** A layered cut file (`FACE_CUT`, `BACK_CUT`, `DRILL_BACK`) plus a 1:1 mounting template. The gate checks three things: zero self-intersections in any contour, every perimeter within ±2% of FreeCAD's own wire length, every pin inside its letter. It also runs a **negative control**: an old, known-broken contour has to *fail* (it still shows 16 self-intersections). If the broken sample ever passes, the gate itself is broken.
3. **Technical drawing.** TechDraw hidden-line projections (front, top, iso) plus a real section cut with `shape.slice()`, assembled into a 3-sheet A3 PDF: dimensions in mm [inch], bill of materials, LED and power-supply sizing, mounting order and a client sign-off box. A sheet gate checks that no two text boxes overlap.
4. **Render.** Blender Cycles, scripted scenes, a fixed set of camera angles.
5. **Package.** A zip for the client. It fails if any source file (`.FCStd`, `.blend`, `.py`, `.json`) would end up inside: the client gets renders, DXF and PDF, never the generator.

Any failed gate stops the build, so a partial package is never produced. One crash taught me that a stage printing "QA PASSED" proves nothing: the drawing step printed its pass line and *then* crashed, and the build happily shipped a 9-file zip without the PDF under `BUILD OK`. Every stage now checks its exit code **and** that its output file exists and isn't empty.

![Render-stage output: channel-letter return depth, seen edge-on against the brick](/images/blog/3d-sign/return-depth-edge.webp)

## What it measurably does

- **Rendering moved to a free GPU.** Final renders run on Kaggle's free Tesla T4s: about **18 s per frame** at 1440 px / 96 samples (a 5-frame batch averaged 18.4 s), against **17–21 minutes per frame** on my laptop CPU, roughly 60× faster. 4K finals at 256 samples take 3–4 minutes a frame on two T4s. The weekly quota is 30 GPU hours.
- **The run is reproducible across machines.** Moved to a 1 GB cloud box, a logo job produced exactly the same DXF counts as on the laptop (74 face contours, 34 backs, 58 drill points). A simple two-line sign ran end-to-end with 5 frames in about 8 minutes (CAD/DXF/PDF 4:49, render 2:39); a 145-part logo needed 30.5 minutes for CAD/DXF/PDF alone, because the drawing projection ran out of RAM and swapped.
- **New sectors break the machine, and that's the useful part.** The first full run found **9 real bugs**. The first veterinary-clinic job, with a logo instead of a text line, found **8 more**: a space character crashed CAD, an optional field was read unconditionally, and a list given as a string printed one letter per line in the PDF *without* crashing. None of these could show up on the earlier jobs because those jobs never ran that code.

I'm not claiming a time saving as a percentage: I never did the same job twice, by hand and by pipeline, so I have no clean baseline.

## Lesson 1: the bug that passed every gate

When a line of text is justified to a fixed length, the letter spacing (tracking) is whatever is left over: `(length − natural width) / gaps`. If the text is naturally wider than the box, tracking goes **negative** and the letters overlap. On one job it came out at **−48.9 mm**. CAD finished, DXF QA passed, sheet QA passed, the build printed `BUILD OK`. I caught it by looking at the PDF.

Every gate was correct and none of them was looking at it. The DXF gate checked whether a contour crosses *itself*, not whether two letters overlap each other. A gate catches exactly what it measures. Try it:

<iframe src="/demos/negative-tracking/index.html" title="Negative tracking demo" height="565"></iframe>

If the embed doesn't load, [open the demo on its own page](/demos/negative-tracking/index.html).

The fix has two parts. A tracking below 2 mm is now a **hard stop**, not a warning. And the width is derived from the text instead of the other way round: glyph widths are read from the font, `width = natural + min_track × gaps`. One detail mattered: FreeCAD lays out by each glyph's bounding box, not by the font's advance width, and computing with advance widths gives a slightly wrong prediction.

## Lesson 2: overlapping bounding boxes prove nothing

A logo arrived as a raster image with no vector source, so I redrew it as polygons. Two parts ended up **0.3 mm** apart: in fabrication they'd fuse and couldn't be cut separately. My first check compared bounding boxes, which is the wrong question. Two ellipses can have overlapping boxes and never touch, or non-overlapping boxes and sit 0.3 mm apart along a diagonal.

The gate now measures the true minimum edge-to-edge distance between polygons and fails under **12 mm**. I validated it in both directions: it passes on approved past jobs (the closest pair on one approved logo is 12.3 mm, so the threshold matches real work) and fails on a copy I deliberately broke to 2.1 mm.

Its first version also had a false positive: it flagged a 520 mm straight edge on a K as "jagged". A gate that fails good work gets switched off and then catches nothing, so a false positive costs as much as a missed bug. The jaggedness check now only runs on curve approximations (16 or more points).

## Lesson 3: fonts can lie to CAD

Some fonts draw a letter as overlapping contours, for example the A's crossbar as a separate shape lying on top of the legs. On screen they look perfect. When CAD extrudes them, the overlap is read as a **hole**: the crossbar disappears, and P, E and R get slits. CAD, DXF and sheet gates all pass this, because each contour on its own is valid.

So there's now a `font_qa` step before CAD that checks the font's contours for overlaps with each other and with themselves. Of the fonts I tried, Quicksand Bold and Nunito Bold fail. Montserrat SemiBold, Bebas Neue and Russo One pass. Google Fonts now mostly ships variable fonts, and pinning a weight with `fontTools.instancer` keeps the overlaps unless you explicitly ask it to remove them.

## Lesson 4: "it looks 2D" is a camera problem

Render sets made of mostly near-frontal shots got the same feedback: "it looks 2D". Nothing was wrong with the geometry. From the front, nothing in the image proves the letters are 80 mm deep or stand 38 mm off the wall. The rule now is **six angles, always including one from below and one profile**: front, 45°, side, from below, profile, macro. On halo-lit signs the profile shot is non-negotiable, because it's the only angle that shows how the light spreads on the wall behind the letters.

![Profile: reverse letters on standoffs, LED wash on the brick behind them](/images/projects/halo-lit-channel-letter-sign/halo-wash-profile.webp)

## Lesson 5: measure lighting changes with exposure held constant

Every "make it more realistic" change goes through an A/B: same frame, same camera, then mean, standard deviation, saturation, % black and % clipped pixels, plus how many pixels changed.

The trap is exposure. Adding a real-world light distribution profile (IES) by wiring its raw output into the lamp made the scene **three times brighter** (mean 51 → 155). It looked amazing, and it was just overexposure. Normalizing by the peak intensity overcorrected: black pixels went from 20% to 65%. The right normalization divides by the solid-angle-weighted **mean** intensity, so total light output stays the same and only the distribution changes. After that, the A/B measured something real: saturation 0.424 → 0.458, no increase in clipped pixels. Accepted.

The same procedure rejected a feature I was sure about. A 1.2 mm shader bevel on letter edges changed the macro frame by 0.49/255 on average, in 3.2% of its pixels: not visible, but slower to render. It's off. If a change produces a big numerical difference, suspect the exposure before you credit the feature.

## Limits and what's open

- Each tool has a clear limit. I can't draw a logo from scratch from a sketch with this, and a new kind of venue still needs a new scene built by hand. Dressing up an old scene for a new sector looked patched-on and was rejected.
- Several projects are still waiting on client decisions (vector logos, site measurements, finish), so "delivered" here means delivered for approval, not installed.
- The procedural light profiles are typical beam shapes, not measured photometry from a real fixture. For a real project the fixture manufacturer's IES file should replace them.

The projects themselves, with renders, cut files and drawings, are on the [projects page](/projects).
