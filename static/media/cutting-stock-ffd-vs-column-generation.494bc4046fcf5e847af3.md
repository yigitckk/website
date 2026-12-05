---
title: "Cutting bars to length: first-fit decreasing vs column generation vs ALNS"
uploadDate: "2026-12-05"
category: "engineering-case-studies"
tags: ["Operations research", "Cutting stock", "Column generation", "Metaheuristics", "Python"]
summary: "On 75 public cutting-stock instances, first-fit decreasing reaches the known optimum on 18, column generation on 28 and ALNS on 32. On 18 sign-shop lists built from real job geometry, FFD is already at the lower bound on 13; where it isn't, column generation is cheapest or tied every time (letter returns: 45 strips → 44, the bound)."
ogImage: "/images/og/cutting-stock-study.png"
---

# Cutting bars to length: first-fit decreasing vs column generation vs ALNS

A sign shop cuts a lot of straight stock: aluminium raceways that carry the letters, return strips that form the letter sides, steel tube for the frame behind. Bars come in fixed lengths (6 m, 2440 mm strips, 12–24 ft extrusions), and the question every week is the same: how many bars do I buy, and how do I cut them so the leftovers are scrap as little as possible?

Most cut-list software answers with **first-fit decreasing (FFD)**: take the longest piece, put it in the first bar it fits, repeat. I wanted to know how much that leaves on the table, so I ran it against column generation and a local-search metaheuristic on public benchmark instances and on lists built from my own sign jobs. The headline:

| | FFD | best-fit decreasing | column generation | ALNS |
|---|---:|---:|---:|---:|
| 75 public instances (BPPLIB): solved to the known optimum | 18 | 18 | 28 | **32** |
| same 75: extra bars over the optimum, summed | 80 | 80 | 59 | **43** |
| 18 sign-shop lists: at the lower bound (rounded up) | 13 | 13 | **16** | 14 |
| letter returns, 5 jobs combined (107 strips, bound 44) | 45 | 45 | **44** | **44** |

So: on a typical weekly list FFD is already optimal and nothing beats it. The better methods earn their keep on bigger, mixed lists and on the hard textbook cases, and the useful thing they add is the **lower bound**, which tells you when to stop looking.

## The problem

One-dimensional cutting stock: pieces with lengths and quantities, stock bars of one or more lengths with a price, and the saw kerf. Cut every piece, minimise the cost of the bars. Two shop details matter and are in every run:

- **Kerf** (3–4 mm here) is lost at every cut, except when the last piece ends exactly at the end of the bar.
- **Offcuts:** a leftover longer than a threshold (500 mm for raceway, 600 mm for steel tube, 300 mm for return strip) goes back on the rack; shorter is scrap. Among plans with the same cost, the one with less scrap and fewer, longer offcuts wins.

Two data sets:

1. **Public:** 75 instances from [BPPLIB](http://or.dei.unibo.it/library/bpplib) (Delorme, Iori & Martello): Falkenauer U and T, Scholl 1–3, Wäscher, Schwerin and Hard28, with their best known optima.
2. **Sign shop:** 18 lists built from the CAD geometry of five real sign jobs plus 48 orders drawn at random (fixed seed) from 21 channel-letter product designs, split into four weekly batches. Raceway = letter-row width − 20 mm (checked against the one job with a designed raceway), return strip = letter outline perimeter + 15 mm seam on 2440 mm strips, steel frame = a 40 × 40 ladder per sign. Job names stay private; jobs are J1–J5.

The second set is realistic in its lengths and mix, not a shop's actual saw log. The order book is simulated. The letter-return lists come straight from the real letters.

## Four methods

- **FFD / BFD:** sort pieces longest first; FFD puts each into the first bar it fits, BFD into the bar where it leaves the least room. Microseconds.
- **Column generation (Gilmore–Gomory, 1961):** a linear program chooses how many times to use each cutting pattern; a bounded knapsack prices the next pattern worth adding, until no pattern improves the LP. The LP value, rounded up, is a **lower bound**: no plan can use fewer bars. To get whole bars I solve the integer master over the generated patterns (HiGHS, 10 s limit) and fix any shortfall with FFD.
- **ALNS (adaptive large neighbourhood search):** start from FFD, repeatedly empty a few bars (the emptiest, random ones, or the ones with most scrap), re-insert their pieces greedily, and keep the change if it costs no more. 3000 iterations, seed 1, stop early at the bound.

Everything is in plain Python with SciPy's HiGHS for the LPs. Runtimes are one core, Python 3.14.

## Measured result

### Public instances

![Bar chart, 75 public instances by family: share solved to the known optimum. FFD and BFD reach it on 18 of 75, column generation on 28, ALNS on 32. FFD is optimal on all Scholl 1 instances and none of Falkenauer T, Scholl 3 or Schwerin; ALNS alone solves Scholl 3 and Schwerin.](/images/blog/cutting-stock/public-optimum-share.webp)

| family | n | FFD | BFD | CG | ALNS | mean time FFD / CG / ALNS (s) |
|---|---:|---:|---:|---:|---:|---|
| Falkenauer U | 5 | 2/5 | 2/5 | 5/5 | 5/5 | 0.000 / 0.34 / 0.01 |
| Falkenauer T | 5 | 0/5 | 0/5 | 2/5 | 0/5 | 0.000 / 0.46 / 0.07 |
| Scholl 1 | 5 | 5/5 | 5/5 | 5/5 | 5/5 | 0.000 / 0.06 / 0.10 |
| Scholl 2 | 5 | 4/5 | 4/5 | 4/5 | 5/5 | 0.000 / 10.97 / 0.00 |
| Scholl 3 (hard) | 5 | 0/5 | 0/5 | 0/5 | 3/5 | 0.000 / 52.39 / 0.19 |
| Wäscher | 17 | 2/17 | 2/17 | 5/17 | 4/17 | 0.000 / 5.04 / 0.09 |
| Schwerin 1 | 5 | 0/5 | 0/5 | 0/5 | 5/5 | 0.000 / 1.84 / 0.00 |
| Hard28 | 28 | 5/28 | 5/28 | 7/28 | 5/28 | 0.000 / 10.31 / 0.16 |
| **all** | 75 | **18/75** | **18/75** | **28/75** | **32/75** | |

Two things I did not expect. First, ALNS beat column generation overall, and it did it in a fifth of a second. Column generation's LP is excellent (rounded up, it equals the optimum on 68 of 75 instances and is one bar short on the other 7), but turning the fractional answer into whole bars is the hard part, and with a 10 s limit on the integer step it got stuck on Scholl 3 (52 s on average, no optimum) and Schwerin. Second, the methods fail on different families: CG is the only one that cracks two Falkenauer T instances, ALNS the only one on Scholl 3 and Schwerin. That is why the tool runs both.

### Sign-shop lists

| list | pieces | lower bound | FFD | BFD | CG | ALNS | waste % FFD → best |
|---|---:|---:|---:|---:|---:|---:|---|
| raceways, weeks 1–4 | 16–18 | 8–11 | = bound | = bound | = bound | = bound | 1.7–2.7 (no change) |
| raceways, month (6 m bars) | 66 | 35 | 35 | 35 | 35 | 35 | 1.3 → 1.1 |
| raceways, month, 4 stock lengths, priced | 66 | 2237.65 | 2260 | 2260 | **2248** | 2260 | 1.4 → 0.8 |
| letter returns, single jobs J1–J5 | 11–29 | 8–11 | = bound | = bound | = bound | = bound | 0.0–3.5 |
| **letter returns, 5 jobs combined** | 107 | 44 | 45 | 45 | **44** | **44** | 2.5 → 0.9 |
| steel frames, weeks 1–4 | 87–109 | 20–28 | 1 over on week 1 | same | **= bound** | 1 over on week 1 | 2.3–2.6 → 0.9–1.3 |
| steel frames, month | 393 | 96 | 98 | 98 | **97** | **97** | 2.2 → 0.9 |
| steel frames, month, rack offcuts first | 393 | 92.66 | 95 | 95 | **93** | 94 | 2.3 → 0.9 |

![Horizontal bars for the 5 of 18 sign-shop lists where the methods differ, as cost above the LP lower bound. Column generation is lowest or tied on all five: 97 vs 98 bars for a month of steel frames, 93 vs 95 with rack offcuts, 28 = bound vs 29 for one week of frames, 2248 vs 2260 with four priced stock lengths, and 44 = bound vs 45 strips for the combined letter returns.](/images/blog/cutting-stock/realistic-gap.webp)

On 13 of the 18 lists every method gives the same number of bars and it equals the lower bound: FFD is provably optimal, and anyone selling you a smarter optimiser for a weekly list of 16 raceways is selling nothing. The gains appear when lists get **longer or mixed**:

- **Combining jobs:** the five letter-return jobs cut separately need 11 + 11 + 8 + 10 + 11 = 51 strips. Cut as one list, FFD needs 45 and column generation 44, which is the bound. Batching saves far more (6 strips) than the better algorithm (1 strip).
- **A month of steel frame members** (393 pieces): FFD 98 bars, CG and ALNS 97, bound 96. One bar of 6 m SHS a month; small, but free.
- **Several stock lengths with prices:** CG chooses the mix of 12/16/20/24 ft bars by price and saves about 0.5 % over FFD; ALNS, which only re-packs, can't change the mix much.

Waste here is already low (1–3.5 %) because sign raceways and frames are long pieces on 6 m bars. Low waste is not the same as optimal: the extra bar on the frames is in the kept offcuts, not the scrap.

## The tool

The same four methods now run in your browser: [Cut List Optimiser for bars, tubes & raceways](/tools/cut-list/). Paste or drop a CSV of `length, quantity`, set stock lengths with prices (and offcuts already on the rack), the kerf and the shortest offcut worth keeping. You get one cut pattern per bar, waste, cost, kept offcuts, the gap to the lower bound, a printable cut sheet and CSV exports. It runs in a Web Worker; the list never leaves your computer.

The browser engine is a JavaScript port with its own revised-simplex LP and a round-down + FFD integer step instead of HiGHS. I checked it against the Python reference on all 93 instances (75 public + 18 sign-shop), running the shipped file in Node:

- FFD, BFD and ALNS (3000 iterations, seed 1) give **identical bars on 93 of 93**;
- the LP value matches HiGHS on 93 of 93 (worst relative difference 6 × 10⁻⁸), so the lower bound shown in the tool is the same number;
- the simpler integer step gives the same column-generation cost on 79, better on 1 and worse on 13;
- end to end, the tool's best plan equals the best of the four Python methods on 85 instances, beats it on 1 and is worse on 7: one bar on six public instances, and 2260 instead of 2248 on the four-stock-length raceway list, where it misses the integer master's cheaper bar mix. On returns it finds 44, the bound.

## Limits

- **The sign-shop lists are built, not logged.** Lengths come from real job geometry with stated rules (raceway = row width − 20 mm, a fixed frame design), and 48 of the 53 orders are drawn from product designs, not sold jobs. A real shop's saw log would have more odd lengths and repeat sizes.
- **The bound is the LP bound.** "At the bound" proves optimality; a gap of one bar does not prove the plan is bad. On the rack-offcut month the bound is 92.66, so 93 is optimal.
- **Column generation's integer step is time-limited** (10 s in Python, round-down + FFD in the browser). With a full branch-and-price it would close more of the public gaps; I did not implement one. The browser version misses the 0.5 % stock-mix saving above.
- **ALNS results depend on the seed and iteration count.** One seed, 3000 iterations; more would find more on Hard28.
- **No real cutting constraints beyond kerf and trim:** no mitres or angle cuts, no bundle sawing, no cut sequence, no splice rules for pieces longer than the bar (they are split into equal parts before optimising).
- **Prices for the four stock lengths are an illustrative list**, not a supplier quote; the 0.5 % saving is about the mix, not the price level.
- **Runtimes are Python on one core** and are only comparable with each other.

The benchmark code (Python, plus the validation against the browser engine) is on GitHub: [github.com/yigitckk/cut-stock-1d](https://github.com/yigitckk/cut-stock-1d). The sign-shop lists in it are lengths and quantities only. If you cut the same profiles every week and want the numbers on your own lists, the [measured material & quote audit](/#audit) does exactly that.
