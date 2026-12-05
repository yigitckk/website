---
title: "Nesting channel-letter parts onto acrylic sheets: a simple heuristic vs OR-Tools"
uploadDate: "2026-12-04"
category: "engineering-case-studies"
tags: ["Operations research", "Nesting", "OR-Tools", "CNC", "Python"]
summary: "109 real letter faces from six sign jobs. Rows by hand: 4 sheets. CP-SAT on bounding rectangles: 3, provably the best rectangles can do. A 100-line true-shape bottom-left heuristic: 2. Measured, with the limits."
ogImage: "/images/og/nesting-study.png"
---

# Nesting channel-letter parts onto acrylic sheets: a simple heuristic vs OR-Tools

A channel-letter sign is cut from flat stock: an acrylic face and an aluminium-composite (ACM) back for every letter. The stock comes in standard sheets, 2440 × 1220 mm (8 × 4 ft) or 3050 × 1500 mm. How the letters are arranged on those sheets, the *nest*, decides how many sheets get bought and how much ends up in the skip.

I wanted a number, not an opinion, so I took the cut files of my own past sign jobs and nested them five ways. The headline:

| 109 letter faces, 6 jobs, 3 mm acrylic 2440 × 1220 | sheets | material cost |
|---|---:|---:|
| Rows, laid out by hand | 4 | £291 |
| OR-Tools CP-SAT on bounding rectangles (60 s) | 3 | £218 |
| **Bottom-left heuristic on the true outline (7 s)** | **2** | **£146** |

The exact solver lost to a short greedy loop. The solver was fine. It was working on the wrong model.

## The problem

Parts are real letter outlines from the `FACE_CUT` and `BACK_CUT` layers of production DXFs: 252 parts from seven jobs, 6 to 29 face parts per job, from about 130 mm to 1.2 m tall. Client names stay private. Jobs are called J1–J7 and part order is shuffled. One job (J7) is a set of trademarked logo cut files, so it is in the numbers but never in a picture.

Rules for every method:

- **5 mm gap** between parts (router kerf plus a margin) and 5 mm from the sheet edge,
- rotation in 90° steps (acrylic has no grain),
- every finished layout is re-checked with exact polygon geometry: each part placed once, inside the sheet, at least 5 mm from its neighbours.

Two ways to score a layout, because shops differ:

- **sheets started**, if leftovers are scrap: part area ÷ (sheets × sheet area);
- **material used**, if offcuts are kept: on each sheet, cut straight across after the right-most part and keep the rest. Part area ÷ that used area.

Prices: 3 mm clear acrylic 2440 × 1220 at [£72.76 ex VAT](https://plasticexperts.co.uk/3mm-clear-acrylic-sheet-8ftx4ft.html), 3 mm ACM 3050 × 1500 at [£140.72 ex VAT](https://mrplastic.co.uk/alupanel-aluminium-composite-sheet-3050mm-x-1500mm-x-3mm-signal-white) (both read 4 Dec 2026).

## Approach: five nesters

1. **Shelf rows.** What you do by hand: sort letters by height, fill a row, start the next row, start a new sheet. It tries rows along the long side and across the short side and keeps the better one, so it is not a straw man.
2. **MaxRects.** A standard rectangle-packing heuristic (`rectpack`). Each letter becomes its bounding rectangle, which may be rotated.
3. **CP-SAT on bounding rectangles.** Google OR-Tools' constraint solver. Sheets are laid end to end on one axis with a single no-overlap constraint, and each part gets a rotation variable. It minimises sheets first, then material used. It is warm-started from the better rectangle heuristic and given an area lower bound, with a 60 s limit. Because of that bound it can *prove* when a sheet count is optimal.
4. **Bottom-left, true shape.** The "simple heuristic". Rasterise the sheet at 2.5 mm. For each part, largest first, try four orientations and put it at the left-most, then lowest, position where it fits, using the real outline. Rasterisation is conservative (a cell counts as taken if the part, grown by half the gap, could touch it), so the 5 mm gap is guaranteed. All feasible positions for a part are found in one FFT correlation. It is under 100 lines and calls no solver.
5. **sparrow, true shape.** A recent state-of-the-art strip-packing algorithm (`spyrrow` Python bindings), used as the "what good nesting software would do" reference. It packs a sheet-high strip and is cut into sheets round by round. I also tried `pynest2d`/`nest2d`. Neither installs from PyPI on current Python, so I skipped them.

## Measured result

![Five layouts of the same 109 letter faces on 2440 × 1220 sheets](/images/blog/letter-nesting/layouts-batch-faces.webp)

**Batches**, where parts from several jobs share sheets:

| batch | rows | MaxRects | CP-SAT (bbox) | bottom-left | sparrow |
|---|---:|---:|---:|---:|---:|
| 109 faces, acrylic 2440 × 1220: sheets | 4 | 3 | 3 ✔ | **2** | 2 |
| material used, m² | 8.57 | 7.30 | 7.17 | **5.48** | 5.32 |
| 97 back plates, ACM 3050 × 1500: sheets | 2 | 2 | 2 ✔ | **1** | 1 |
| material used, m² | 7.26 | 6.44 | 6.20 | **4.57** | 4.28 |
| 132 faces incl. large logos, 3050 × 1500: sheets | 6 | 4 | 4 ✔ | **3** | 3 |
| runtime (109-face batch) | <0.1 s | <0.1 s | 60 s | 7 s | 43 s |

✔ CP-SAT proved this is the minimum number of sheets *for the rectangles*.

In money, for the 109-face batch, the bottom-left heuristic saves **£145.52 against rows (2 of 4 sheets)** and **£72.76 against the best possible rectangle packing**. For the ACM backs it saves one £140.72 sheet against every rectangle method. If offcuts are kept, the material used drops 36 % against rows and 23 % against CP-SAT on the faces.

**Single jobs** are the more common case, and the story there is more modest. Every method fits one job's faces on one sheet, so the sheet count is a tie. The difference is in the offcut you keep. Across the six public jobs, rows use 9.82 m², CP-SAT 7.82 m² and the bottom-left heuristic 7.50 m² (−24 % against rows). On two of the six jobs CP-SAT on rectangles *beat* the heuristic. One of them is all tall, condensed capitals, which are nearly rectangles already, and there an optimiser on rectangles is the better tool.

![Material utilisation per instance and method](/images/blog/letter-nesting/utilisation.webp)

### Why rectangles lose

![Part area as a share of its bounding rectangle](/images/blog/letter-nesting/bbox-fill.webp)

The median letter covers **56 %** of its own bounding rectangle. An A, a Y, an L or a diagonal slash is mostly air inside its box. A rectangle packer treats that air as material, so even a perfect rectangle packing can't get much better than about half full. CP-SAT found that ceiling and proved it. The heuristic tucks small letters into the concave space of big ones, under the arms of a Y or inside the bowl of a C, and a rectangle model can't express that move.

The lesson is not "heuristics beat solvers". Get the model right first, then pick the optimiser. The obvious next step is an exact solver on the true shape: CP-SAT with no-fit polygons, or a MIP on a placement grid. That is a much harder model. sparrow gives a sense of the headroom: on the batches the bottom-left heuristic is within 2–4 points of it (and ahead on the largest), but on some single jobs it is 5–10 points behind.

## Try it

Pick a sheet, a gap and a method; the bottom-left heuristic runs in your browser on the same 109 outlines. CP-SAT and sparrow layouts are replayed from the Python benchmark.

<iframe src="/demos/letter-nesting/index.html" title="Letter nesting demo: synthetic stand-in outlines on stock sheets" height="885"></iframe>

If the embed doesn't load, [open the demo on its own page](/demos/letter-nesting/index.html). It is one HTML file plus an 82 KB JSON of outlines, with no libraries. To keep client work private, the demo uses a synthetic stand-in: generic glyphs with the same jobs, part counts and heights as the real set, and it reaches the same sheet counts (2 sheets true-shape). The tables above are from the real files. The browser version uses a 5 mm grid by default (switch to 2.5 mm to match the benchmark), which makes it slightly less tight.

**Use it on your own files:** the same engine is now a free tool, [Sheet Nesting for sign & laser shops](/tools/sheet-nesting/). Drop your DXF cut files (mm or inch, letter counters kept as holes), set the sheet, gap and price, and download a nested DXF per sheet. It runs entirely in the browser; the files are never uploaded.

**Code:** [github.com/yigitckk/letter-nesting](https://github.com/yigitckk/letter-nesting). The client outlines are not in the repo: it ships a synthetic stand-in (generic glyphs, same job and part structure) so every script runs, plus the measured tables from this post.

## Limits

- **Batching assumes same material.** Faces from different jobs are often different colours or thicknesses, and then they can't share a sheet. The single-job numbers are the conservative case.
- **Neither cost view is the whole truth.** "Sheets" treats leftovers as scrap; "material used" assumes every offcut gets used. Real shops sit in between.
- **This is not a CAM nester.** No lead-ins, tabs, common-line cuts or cutting time.
- **Rotation is free here.** Brushed or mirrored ACM and directional films forbid it, and that costs utilisation.
- **Small parts land inside letter counters** in the heuristic. That is real saving, but those parts need hold-down on a vacuum bed.
- **The 2.5 mm raster adds up to ~3.5 mm of extra clearance** per part, so the heuristic's numbers are slightly pessimistic.
- **CP-SAT's proof is about sheet count for rectangles only.** Material used was not proven optimal in 60 s.
- **Small sample:** seven jobs, one designer's lettering style. Script fonts or very uniform block capitals will shift the gaps.
- **Prices** are single UK list prices ex VAT with no quantity breaks. The 3050 × 1500 acrylic price is scaled by area from the 8 × 4 sheet.
