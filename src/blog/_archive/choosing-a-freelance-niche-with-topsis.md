---
title: "Choosing a freelance niche with TOPSIS (and where weighted sums lie)"
uploadDate: "2026-12-05"
category: "engineering-case-studies"
tags: ["Decision science", "MCDM", "TOPSIS", "Sensitivity analysis", "Monte Carlo", "Python"]
summary: "Ten freelance niches, seven criteria, scores taken from my own dated research notes. One niche, turning engineering drawings into ERP data, is in the top 3 for 94% of random weightings. The niche that wins at my own weights leads by 0.031, wins only half of nearby weightings, and loses #1 to a weighted sum, VIKOR and PROMETHEE II. In-browser demo with weight sliders."
---

# Choosing a freelance niche with TOPSIS (and where weighted sums lie)

This week I had to decide where my evening hours go this winter. I have a few hours on weekday evenings and weekends, and a shortlist of freelance lines that all looked reasonable in my notes. Last week's note did what most people do: it scored each option 1–5 on five criteria, added the scores up, and ranked by the total. A DXF quoting tool for laser and sign shops won with 22 points, one ahead of extracting data from engineering drawings (21) and two ahead of supplier invoice processing (20).

One day later a second round of research knocked out part of that lead. Here I run the same decision through TOPSIS and three other methods, then check how much of the answer depends on weights I made up.

**Short answer:** turning engineering drawings into structured ERP data is the robust choice. It ranks in the top 3 for **94%** of 20,000 random weightings and for **88%** of weightings near my own. The quoting tool, #1 at my own career-heavy weights, leads by **0.031** in TOPSIS closeness. It is #1 in only **50%** of nearby weightings, and the weighted sum, VIKOR and PROMETHEE II all pick the drawing-data niche instead. MCDM didn't produce any new facts here. It showed me which of my conclusions were real and which came from the arithmetic.

## The problem

Ten alternatives, all real options from my notes:

| niche | what it is |
|---|---|
| 3D sign mockups + DXF | renders and cut files for sign shops (my existing work) |
| Listing image sets | Etsy/Amazon product image sets |
| Drawing → ERP data | technical PDFs/drawings → Excel/ERP fields, with an accuracy report |
| Invoice/PO → ERP | supplier invoices and POs → line items matched to POs |
| DXF quoting tool | DXF → cut length, pierces, price, using the shop's own rates |
| Material & quote audit | measure a shop's sheet use and quote accuracy on its own past files |
| LLM eval suites | evaluation and regression tests for startups' LLM features |
| Agency subcontracting | white-label automation builds for AI agencies |
| Generic SMB automation | n8n/Make automations for small businesses |
| Catalog/feed ops | product catalogue and AI-shopping feed clean-up |

Seven criteria, each scored 1–5:

- **Speed to first cash.**
- **Margin after AI:** price relative to the hours that are still mine once agents do the routine work.
- **Demand evidence:** paid listings with budgets.
- **Competition intensity:** a *cost* criterion, so 5 means crowded.
- **Asset fit:** how much of the work my existing pipelines and portfolio already cover.
- **Career compounding:** how much it builds toward applied-AI and OR roles.
- **Learning value.** To keep this one from being pure feeling, I scored it by a counted rule: 1 + the number of my documented skill gaps the work forces me to close. The six gaps are customer discovery, LLM evaluation, ERP integration, OR modelling on a real cost function, a web front end, and a measured before/after case.

![Decision matrix: ten niches by seven criteria, scores 1–5, darker cells are better](/images/blog/topsis-niche/decision_matrix.png)

**Every cell comes from a note, with a reason attached.** Most come from a buyer-first scan dated 4 December, which had already scored eight of these offers on five of the criteria. Competition and learning value come from a niche-falsification note written a day later. Sign mockups and listing images come from an earlier service menu and a pricing lab report.

**Where the two notes disagree, the later one wins.** The 4 December note gave the quoting tool a 5 on margin. The 5 December note found the exact target buyer, a small laser shop, paying **$250 fixed** for an estimating tool, with **50+ proposals** on the job. It also found at least **eight quoting and nesting tools at $19–425 a month**, plus free ones. So the quoting tool drops to margin 3 and competition 5.

**One cell is a placeholder.** The audit's price is deliberately not set in the notes, so it gets the midpoint, 3. I sweep it below.

## Approach

**TOPSIS** ranks each option by how close it sits to an ideal point and how far from an anti-ideal one. In detail:

1. Each criterion column is divided by its Euclidean norm (vector normalisation) and multiplied by its weight.
2. The ideal takes the best value in each column: the maximum for benefit criteria, the minimum for competition. The anti-ideal takes the worst.
3. The closeness coefficient is C = d⁻ / (d⁺ + d⁻), where d⁺ is the distance to the ideal and d⁻ the distance to the anti-ideal. C = 1 is the ideal point.

To see where the answer depends on the method, I ran three more:

- **Weighted sum** on the fixed 1–5 scale. This is what my note did, with weights added.
- **VIKOR** (v = 0.5). It ranks by a blend of total regret and worst single regret, and it has a built-in test of whether #1 is clearly ahead.
- **PROMETHEE II.** It compares every pair of options criterion by criterion. A gap of 2 or more scale points counts as full preference; smaller gaps count proportionally.

And three weight profiles:

| criterion | equal | career-heavy (mine) | cash-heavy |
|---|---:|---:|---:|
| speed to first cash | 14.3% | 10% | 30% |
| margin after AI | 14.3% | 10% | 20% |
| demand evidence | 14.3% | 10% | 20% |
| competition (cost) | 14.3% | 10% | 10% |
| asset fit | 14.3% | 15% | 10% |
| career compounding | 14.3% | 30% | 5% |
| learning value | 14.3% | 15% | 5% |

## Measured result

### Three weight profiles, three different winners

![TOPSIS closeness for the ten niches under equal, career-heavy and cash-heavy weights](/images/blog/topsis-niche/topsis_profiles.png)

| rank | equal | career-heavy | cash-heavy |
|---:|---|---|---|
| 1 | Drawing → ERP data **0.744** | DXF quoting tool **0.773** | Invoice/PO → ERP **0.748** |
| 2 | Invoice/PO → ERP 0.695 | Drawing → ERP data 0.742 | Drawing → ERP data 0.745 |
| 3 | DXF quoting tool 0.627 | Material & quote audit 0.734 | Catalog/feed ops 0.690 |
| 4 | Material & quote audit 0.580 | Invoice/PO → ERP 0.701 | Agency subcontracting 0.630 |
| 10 | Listing images 0.301 | Listing images 0.192 | Material & quote audit 0.319 |

The bottom of the table is stable. Sign mockups, listing images and generic SMB automation are in the bottom four under every profile. They are fast to start, but they are low-margin, crowded, and do nothing for the career line.

The top is where the decision is, and two of the three winners lead by very little: 0.031 under career-heavy weights, 0.003 under cash-heavy.

### Four methods, same data

![Rank of each niche by method (TOPSIS, weighted sum, VIKOR, PROMETHEE II) and weight profile](/images/blog/topsis-niche/ranks_by_method.png)

- **Equal weights:** all four methods put drawing → data first.
- **Career-heavy:** only TOPSIS puts the quoting tool first; the other three pick drawing → data. VIKOR's acceptable-advantage test fails, and its compromise set is {drawing → data, quoting tool, audit}. In VIKOR's terms, at my own weights these three can't be separated.
- **Cash-heavy:** TOPSIS picks invoice/PO by 0.003; the other three pick drawing → data.

Across the 20,000 random weightings below, TOPSIS and the weighted sum disagree on #1 in **20%** of them. Near my career-heavy weights the figure is **23%**, and near the cash-heavy weights **35%**.

**So where does the weighted sum lie?** Not by picking a worse winner. Here it agrees with VIKOR and PROMETHEE more often than TOPSIS does. It lies in three other ways:

- **It turns noise into a ranking.** My note's 22 vs 21 vs 20 looked like an order. On integer judgement scores, a one-point gap is smaller than the error in any single score.
- **It averages away vetoes.** My own scoring rubric says a single very low dimension should eliminate an option. The quoting tool has competition 5, the audit has speed 1, and listing images and sign mockups have career 1. Any compensatory method, TOPSIS included, lets strong scores elsewhere buy those back. The demo marks them as flags instead of hiding them.
- **It hides dependence on the method itself.** The weighted sum gives one list and no hint that a defensible alternative method would pick a different #1 at one weighting in five.

### Rank acceptability: how often each niche wins when the weights are uncertain

I don't really know my weights to within 5 points, so I sampled them:

- **Any weights:** 20,000 weight vectors drawn uniformly over every possible weighting (Dirichlet, α = 1).
- **Near my weights:** 20,000 draws concentrated around the career-heavy profile (α = 30 × weight), so each weight typically wanders by ±4–8 points.
- **Plus score noise:** a third run also nudges every score −1 or +1 with probability 25% each, to cover scoring errors as well.

![Share of weight samples in which each niche ranks first (dark) and in the top three (light), for uniform weights and weights near the career-heavy profile](/images/blog/topsis-niche/rank_acceptability.png)

| niche | any weights: #1 / top 3 | near my weights: #1 / top 3 | any weights, scores ±1: #1 / top 3 |
|---|---:|---:|---:|
| Drawing → ERP data | **47% / 94%** | 28% / **88%** | **40% / 78%** |
| Invoice/PO → ERP | 17% / 73% | 2% / 36% | 21% / 62% |
| DXF quoting tool | 17% / 48% | **50%** / 85% | 16% / 49% |
| Material & quote audit | 9% / 37% | 17% / 63% | 13% / 43% |
| LLM eval suites | 3% / 14% | 4% / 27% | 5% / 25% |
| Catalog/feed ops | 5% / 20% | 0% / 0% | 4% / 21% |
| Agency subcontracting | 2% / 12% | 0% / 0% | 1% / 11% |
| Sign mockups, listing images, generic SMB | 0% / ≤ 2% | 0% / 0% | ≤ 1% / ≤ 4% |

This is the headline. **No niche wins robustly.** The quoting tool takes #1 in half the weightings near mine, and the drawing-data niche in just over a quarter. But **drawing → data is almost never out of the top 3**, whatever the weights. It keeps that position (78%) when every score is allowed to be off by one.

### How far can one weight move before the career-heavy #1 changes?

![Which niche is #1 as each weight moves from 0 to 1, others rescaled; black tick marks the career-heavy profile](/images/blog/topsis-niche/stability_intervals.png)

I moved one weight at a time and rescaled the others proportionally. The quoting tool stays #1 only while:

- speed is between 4% and 17%,
- margin is at most 15%,
- competition is at most 13%,
- evidence is at most 27%,
- career compounding is at least 24%.

Push past almost any of those edges and drawing → data takes over. The exceptions: more weight on evidence hands #1 to invoice/PO, and very little weight on speed hands it to the audit. In other words, the quoting tool wins only if I care a lot about career and very little about cash. That's a fair description of me in some weeks, but it's a narrow window to commit to.

### Rank reversal: TOPSIS's known weak spot

TOPSIS normalises each column over the alternatives in the set, so adding or removing one option can reorder the others. I ran 13 add/remove checks per profile: remove each niche, add each of the two documented offers I had held back (a parametric DXF generator and a reorder dashboard), and add both together.

- **Career-heavy:** removing the quoting tool, or the LLM-eval niche, swaps drawing → data and the audit.
- **Cash-heavy:** removing generic SMB automation reorders sign mockups against two other niches.
- **Adding** the held-back offers caused no reversals.

It's a reminder that the ranks below the winner are partly artefacts of what else is on the list.

### Two evidence checks

- **The evidence update.** With the quoting tool scored as it was on 4 December (margin 5, competition 3), TOPSIS ranks it #1 under equal weights as well as career-heavy ones. The one-day update alone moves it from #1 to #3 at equal weights. A single new data point changed more than any choice of method.
- **The unknown audit price.** Sweeping the audit's margin from 1 to 5 moves it between #2 and #5 under my weights. It never changes #1. Under cash-heavy weights it stays last at every price, because the plan gives the first five audits away free. The audit is a career and research bet, not a cash line, and the matrix says so without my having to argue it.

## Play with it

The demo runs the same TOPSIS and Monte Carlo in your browser:

- Start from a preset and move the sliders. The weights renormalise to 100%.
- The ranking table shows where the weighted sum disagrees with TOPSIS, plus the veto flags.
- The acceptability chart resamples 4,000 weightings either near your sliders or anywhere. You can also add ±1 score noise.
- Hover over any cell of the matrix to see the note it came from.

<iframe src="/demos/topsis-niche/index.html" title="TOPSIS niche chooser: weight sliders, live ranking and rank acceptability" height="1760"></iframe>

If the embed doesn't load, [open the demo on its own page](/demos/topsis-niche/index.html). It's a single HTML file with no libraries. A Node script extracts the JavaScript engine from that file and checks it against the Python reference: TOPSIS and weighted-sum scores agree to within 1e-6, and the browser's Monte-Carlo acceptability agrees with Python's 20,000-sample run within 2 standard errors for every niche (46 of 46 checks).

## What I'm doing with it

Drawing → data first. It's the choice that survives the method, the weights and ±1 errors in the scores. It's also fast to first cash, and it builds the same PDF/DXF parsing and accuracy-report engine that the quoting tool and the audit need later. The quoting tool and the audit stay as the next step, built on that engine and on the evidence its accuracy reports produce, rather than as the first bet.

## Limits

- **The scores are judgements, from one person and about a week of desk research.** They're read off listings, prices and forum threads, not paid conversions. MCDM structures the judgement. It doesn't create data: everything above says how much the conclusion depends on the weights and on score errors, nothing about the market.
- **The criteria overlap.** Career compounding and learning value share a lot, and so do asset fit and speed. Overlapping criteria double-count whatever they share.
- **Ordinal scores are treated as interval data.** TOPSIS, the weighted sum and VIKOR all treat a 4 → 5 step as worth the same as a 1 → 2 step. PROMETHEE's preference function softens this, but it doesn't remove it.
- **The weights are mine, not elicited** with swing weighting or AHP. The Monte-Carlo runs are there to cover that gap, not to replace it.
- **Speed to first cash is a forecast.** Nobody has paid for any of these lines yet. Four weeks of proposals and interviews should replace the speed and evidence columns with measured numbers, and then this gets re-run.

The Python reference (decision matrix with a source on every cell, the four methods, the sensitivity runs, the chart script and the JS-vs-Python check) reproduces every number here in about 3 seconds. It's on GitHub: [github.com/yigitckk/niche-topsis](https://github.com/yigitckk/niche-topsis).
