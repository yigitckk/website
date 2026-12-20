---
title: "Where I'm heading: operational problems, measured AI"
uploadDate: "2026-12-13"
category: "ideas-notes"
tags: ["Direction", "Operations research", "Applied AI", "MCDM", "AI agents"]
summary: "I counted my year: 108 commits across 14 repositories, but the month with a real client produced 2,304 production files while the months without one produced plans. So I am narrowing to five operational problem families, each with shipped work, an open research question and the technique I learn next."
---

# Where I'm heading: operational problems, measured AI

For most of this autumn I knew a lot of techniques and could not say what I was for. I wrote plans, research notes and strategy documents, ran automated reports every night, and sent cold emails. At the end of the year I counted what actually came out.

## What the year's numbers say

I counted from my own notes, task tracker, Git history and file system, from January to 13 December 2026:

| | Sep | Oct | Nov | Dec (13 days) |
|---|---:|---:|---:|---:|
| Planning and research notes | 88 | 138 | 32 | 39 |
| Production files (CAD, renders, cut files) | 0 | 307 | 2,304 | 195 |
| Commits to public code | 5 | 21 | 0 | 39 |

November had a real client who needed sign visuals and fabrication files every week. It was the month with the fewest plans and by far the most output. When that work ended in December, the planning notes came back.

Two more numbers made the point. My task tracker holds 1,374 tasks and 12% of them are done. An automated outreach pipeline sent 67 cold emails and logged no replies; it was still selling a service I had stopped offering.

The lesson I take from this: **output follows a real problem with a real person behind it, not a better plan.** So the direction has to be a set of problems, not a set of techniques.

## The five problem families

Everything I have built that held up under measurement fits one of five everyday operational questions. The full map, with links and status, is on [/direction](/direction).

1. **Material: cutting and packing.** *How many sheets or bars do these parts really need?* Shipped: a free [sheet-nesting tool](/tools/sheet-nesting/) (109 real letter faces: 4 sheets by hand, 2 nested, £291 → £146) and a [cut-list tool](/tools/cut-list/).
2. **Capacity and time.** *Why do jobs run late?* Shipped: a [simulation of a second CNC router](/blog/discrete-event-simulation-second-machine) (85% busy, 7.6% of jobs late; it pays once a late job costs more than about $270).
3. **Stock under uncertainty.** *How much should we keep of parts that rarely move?* Shipped: [spare-parts forecasting](/blog/forecasting-a-part-that-moves-twice-a-year) on 2,674 real series (−16.6% error with a per-part method choice).
4. **Decisions with several criteria.** *Which supplier, machine or job first, and how stable is that choice?* Shipped: [a rank-stability study](/blog/choosing-a-freelance-niche-with-topsis) across 20,000 random weightings.
5. **AI systems you can check.** *Is the AI part right, and can other software rely on it?* Shipped: [a RAG chunk-size study](/blog/chunk-size-vs-retrieval-quality) (512-word chunks drop dense retrieval from 87% to 48%) and [a decision API that AI agents pay per call](https://github.com/yigitckk/x402-paid-tool) over HTTP 402, on testnet.

Industrial engineering is the lens, optimisation and machine learning are the tools, and the sector is not the boundary. Sign and laser shops are simply where my first real data comes from.

## How it compounds

Each family has three layers, and each layer feeds the next:

- **Product:** a small tool or a measured audit that a business can use this week. For material, that is the [measured material & quote audit](/#audit): a shop sends its cut files and gets back the sheets the same parts need, in money.
- **Research:** the audits produce data nobody publishes. Real shop cut files make a real-world nesting instance set; real planner choices make a test of whether multi-criteria rankings match what people actually decide. From February 2027 I take both questions to NOVA FCT in Lisbon.
- **Next technique:** where the problem outgrows the current method, I learn the next one: learned placement for nesting, constraint programming for crew schedules, preference learning for decisions, evaluation sets for agent workflows.

The rule for myself: a new technique or a new sector only enters when a problem from one of these families needs it.

## Limits

- The yearly counts come from my own records. Notes before August are missing because my notes system starts then, so the table starts in September.
- Production files are a crude measure. One render set can be dozens of files; one commit can be a whole study.
- None of the five families has a paying customer yet. The material audit is offered free to the first five shops so that there is data to judge it on. If fewer than five shops talk to me by early January, I will drop that angle and follow the problem I heard most often.

## Onward

- The full map with status for every item: [/direction](/direction)
- How each project is run: [How I work](/about)
- What I am doing this season: [/now](/now)
