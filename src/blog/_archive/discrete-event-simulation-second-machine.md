---
title: "Discrete-event simulation: when does a second machine pay off?"
uploadDate: "2026-12-04"
category: "learning-notes"
tags: ["Operations research", "Discrete-event simulation", "Capacity planning", "SimPy", "Python"]
summary: "A sign workshop's CNC router is 85% busy and 7.6% of jobs ship late. A SimPy model with shifts, setups and rush orders says a leased second router pays once a late job costs more than about $270, or from about 4.2 orders a day at $150. In-browser demo, checked against SimPy."
---

# Discrete-event simulation: when does a second machine pay off?

The [queueing note](/blog/queueing-intuition-90-percent-busy) ended on the shape of the curve: waits blow up as a machine gets close to 100% busy. That's the right intuition, but it doesn't answer the question an owner actually asks: *should I lease a second router, pay overtime, or add a second shift, and from what order volume?* The textbook formulas can't answer it either. They assume a machine that runs around the clock, one class of job, and no due dates.

So this note builds a **discrete-event simulation** (DES) of the workshop as it really runs, puts a price on each option, and reads off where the lines cross.

**Short answer, with the assumptions below:** at 4 orders a day the router is about 85% busy and **7.6% ± 0.7%** of jobs finish late. A leased second router costs about **$1,706 a month** (lease plus operator time). It pays once a late job costs the shop more than **about $270**. At $150 per late job it pays from about **4.2 orders a day** (≈ 89% busy). Two hours of daily overtime is almost as good and $200–300 a month dearer, up to about 4.6 orders a day.

## The problem

A small sign workshop, one CNC router:

- **Orders** arrive at random (Poisson) during office hours, 08:00–16:00, on average **λ = 4 per working day**.
- **15% are rush jobs.** They jump the queue (they don't interrupt the job on the machine) and are due **the next working day**. Standard jobs are due in **3 working days**.
- **Cutting time** is lognormal with mean **1.4 h** and coefficient of variation 0.8: most jobs are short, a few panels take 4–5 h.
- **Setup** (load the sheet, zero the tool, change bits) adds **0.3 h** per job.
- The router runs **08:00–16:00**. A job still running at 16:00 pauses and resumes the next morning.

The load is 4 × (1.4 + 0.3) = 6.8 machine-hours a day against 8 available: **85%**. Four options:

| option | what changes | extra cost per month |
|---|---|---:|
| 1 router, 8 h | nothing (baseline) | $0 |
| 1 router, 10 h | 2 h overtime a day at 1.5 × $30/h | $1,875 |
| 1 router, 16 h | a second shift, 8 h at $30/h | $5,000 |
| 2 routers, 8 h | leased second router + 1 h/day of operator time | $1,706 |

**Where the money numbers come from.** The lease is a real advertised figure: Laguna's 2025 year-end offer lists its [4×8 SmartShop 2 Pro at $53,995, financed at $1,081/month](https://lagunatools.com/section-179-2025). ShopSabre's own pages advertise financing from [$507/month for an entry-level RC10](https://www.shopsabre.com/cnc-routers/rc-series) to [$1,414/month for an IS-M 612](https://www.shopsabre.com/cnc-routers/is-m-series/) (US prices, checked December 2026). Everything else is an **assumption you should replace with your own**: $30/h loaded operator cost, 1.5× for overtime, 1 extra operator-hour a day to tend a second machine, 20.8 working days a month, and **$150 per late job** (a discount, expedited delivery, some lost repeat business). Lost orders, where a customer goes elsewhere because the quoted lead time is too long, are not modelled.

## Approach: discrete-event simulation

A DES skips through time from one event to the next (an order arrives, a router finishes, a shift ends) and updates the state at each one. Nothing happens between events, so a simulated year of this workshop takes a few milliseconds. The model is written in [SimPy](https://simpy.readthedocs.io/); the core is short:

```python
def job(j):
    with router.request(priority=0 if j["rush"] else 1) as req:   # rush first, FIFO within class
        yield req
        j["start"] = env.now
        end = finish_time(env.now, j["work"], p.shift_h)          # skips closed hours
        yield env.timeout(end - env.now)
        j["done"] = env.now
```

`finish_time` walks the work through the daily open windows, so a 3-hour job started at 15:00 on one shift finishes at 10:00 the next day.

**Experiment design:**

- **Warm-up:** the shop starts empty, which is unrealistically good, so the first 20 working days are discarded.
- **Run length:** 250 measured working days (one year) per replication.
- **Replications:** 20–30 independent runs per configuration (400 where the decision is close). Each reported number is a mean over replications with a 95% confidence interval (Student t). One run gives you a single noisy year; replications show you how much a year can vary.
- **Outputs:** utilisation, mean and 95th-percentile lead time (order to finished part, in working days), time-average jobs in the shop (WIP), and the share of jobs finished after their due date.

## Measured result

Base case, λ = 4 orders/day, 30 replications (mean ± 95% CI):

| option | utilisation | mean lead (days) | 95th-pct lead (days) | WIP (jobs) | late jobs | late rush jobs |
|---|---:|---:|---:|---:|---:|---:|
| 1 router, 8 h | 84.1% ± 1.1 | 0.99 ± 0.10 | 3.08 ± 0.42 | 3.94 ± 0.42 | 5.4% ± 1.9 | 1.5% ± 0.5 |
| 1 router, 10 h | 67.3% ± 0.9 | 0.36 ± 0.02 | 1.19 ± 0.11 | 1.44 ± 0.09 | 0.2% ± 0.2 | 0.4% ± 0.2 |
| 1 router, 16 h | 42.1% ± 0.6 | 0.14 ± 0.00 | 0.36 ± 0.02 | 0.56 ± 0.02 | 0.0% | 0.1% ± 0.1 |
| 2 routers, 8 h | 42.1% ± 0.6 | 0.25 ± 0.00 | 0.83 ± 0.01 | 0.98 ± 0.02 | 0.0% | 0.3% ± 0.2 |

Three things stand out.

1. **Priority protects the rush jobs, and the standard jobs pay for it.** On one router, 1.5% of rush jobs are late against a 1-day promise, while overall lateness is several times higher. The queue doesn't disappear. Priority just moves it onto the jobs with the longer due date.
2. **A second router and a second shift give the same capacity but not the same lead time.** Both halve utilisation to 42%. But with two routers on day shift, a job that arrives at 15:30 still sits overnight, so the 95th-percentile lead time bottoms out at about 0.83 days (≈ 20 hours). A second shift cuts the job the same evening. If your customers care about next-morning delivery, that difference matters more than utilisation.
3. **Two hours of overtime does most of the work.** Going from 8 to 10 open hours drops utilisation from 84% to 67%, and on the ρ/(1 − ρ) curve that's the difference between the steep part and the flat part.

**Sensitivity on order volume.** The decision depends on λ, so I swept it from 3 to 5.8 orders a day (20 replications per point). Above 4.7 orders a day a single 8-hour router can't keep up at all (load > 100%), so its line stops there:

![Late jobs and 95th-percentile lead time against orders per working day, four capacity options](/images/blog/des-capacity/late-and-p95.png)

![Monthly cost (capacity plus $150 per late job) against orders per working day](/images/blog/des-capacity/monthly-cost.png)

Reading the cost chart at $150 per late job:

- **Below ~4.1 orders/day, keep one router.** At 3.8 orders/day the baseline costs about $500/month in late jobs; every capacity option costs more than that.
- **From ~4.2 orders/day, the second router is the cheapest option.** At 4.2 the baseline already loses about $1,900–2,100/month to late jobs (depending on the run).
- **Overtime runs $200–300/month behind the second router** until ~4.6 orders/day, then its own lateness starts to climb. With overtime at 1.25× instead of 1.5× the two swap places, so treat them as a tie that depends on your labour contract.
- **The second shift is never cheapest here.** It buys the best lead times, at $5,000/month. It only pays if fast turnaround itself wins work, and this model doesn't price that.

**Break-even, precisely.** Near the crossover the late-job share is noisy, so I ran the baseline 400 times:

| orders/day | late jobs, 1 router | late jobs, 2 routers | late jobs avoided / month | 2nd router pays if a late job costs more than |
|---:|---:|---:|---:|---:|
| 3.8 | 4.0% ± 0.4 | 0.04% | 3.1 | $545 ($490–614) |
| 4.0 | 7.6% ± 0.7 | 0.04% | 6.3 | $271 ($248–299) |
| 4.2 | 14.2% ± 1.1 | 0.05% | 12.4 | $138 ($128–149) |

Five percent more orders, from 4.0 to 4.2 a day, halve the break-even price of a late job. That's the queueing curve again, now with a dollar sign on it.

**How much one year can vary.** Treat each replication as one possible year for the same shop with the same demand. At 4 orders a day the share of late jobs has a **median of 5.8%, but the 10th–90th percentile range is 0.7% to 16.5%**, and the worst of 400 simulated years hit 47.7%. That's also why the 30-replication base table (5.4% ± 1.9) sits below the 400-replication estimate (7.6% ± 0.7). The distribution is skewed: a few bad years pull the mean up, and 30 runs often miss them. An owner who decides from last year's numbers is reading one draw from that range.

## Play with it

The demo runs the same model in your browser: 20 replications for the baseline and 20 for your option every time you move a slider, plus a cost-versus-volume curve and one typical simulated week on the router(s). Try a 2.0 h mean cutting time, or a 5-minute setup, and watch the break-even move.

<iframe src="/demos/des-capacity/index.html" title="Discrete-event simulation: one CNC router or two" height="1430"></iframe>

If the embed doesn't load, [open the demo on its own page](/demos/des-capacity/index.html). It's a single HTML file with no external libraries. The random generator is seeded, so the same settings always give the same numbers.

## Checking the browser sim against SimPy

The demo is a separate implementation (a hand-written event loop in JavaScript with its own random generator), so I checked it against the SimPy model. A script pulls the engine code out of the shipped HTML file, runs it under Node with seeds unrelated to SimPy's, and compares 50 replications from each on six configurations and five metrics. A difference counts as consistent if it lies inside the 95% CI of the difference, √(h²_SimPy + h²_JS).

Result: **30 of 30 comparisons consistent.** A few rows:

| λ | option | metric | SimPy | JS (browser engine) | difference |
|---:|---|---|---:|---:|---:|
| 4.0 | 1 × 8 h | utilisation % | 84.80 ± 0.86 | 84.69 ± 0.95 | −0.10 |
| 4.0 | 1 × 8 h | p95 lead (days) | 3.14 ± 0.29 | 2.97 ± 0.23 | −0.17 |
| 4.0 | 1 × 8 h | late % | 6.69 ± 1.66 | 5.23 ± 1.14 | −1.46 |
| 4.4 | 1 × 8 h | late % | 28.63 ± 4.83 | 25.28 ± 4.55 | −3.35 |
| 4.0 | 2 × 8 h | p95 lead (days) | 0.83 ± 0.00 | 0.84 ± 0.00 | +0.00 |
| 5.4 | 2 × 8 h | WIP | 1.54 ± 0.03 | 1.54 ± 0.03 | −0.00 |

With 200 replications each at the base case, the two agree on utilisation to within 0.05 percentage points (85.07% vs 85.03%; theory says 4 × 1.7 / 8 = 85.0%). One pitfall I hit along the way: my first version reused the same seed block for every configuration (common random numbers). That's good for comparing options, but it made the six JS-vs-SimPy differences correlated, and all six utilisation differences came out with the same sign. With independent seeds that pattern went away.

## Limits

- **The parameters are plausible, not measured.** Arrival rate, cutting-time distribution and setup should be fitted from a real job log (order dates, controller run times) before the break-even numbers mean anything for a specific shop.
- **The operator isn't modelled as a resource.** Two routers never wait for one person to load them; the extra operator hour is a cost, not a constraint. If one person really runs both machines, the second router is worth less than shown.
- **Lateness has a flat price, and lost orders aren't modelled.** In practice, long quoted lead times lose orders before they ever become late, which makes the one-router option look better than it is at high load.
- **No seasonality, breakdowns, batching of similar jobs or material delays.** All of these add variability, and variability moves the break-even down.
- **Lease versus buy isn't compared.** The cost is a monthly lease payment with no residual value, tax treatment or financing term. This is a capacity decision, not a full investment appraisal.

The Python reference code (model, the experiment script that reproduces every table and chart in about a minute, and the JS-vs-SimPy validation) is on GitHub: [github.com/yigitckk/des-capacity](https://github.com/yigitckk/des-capacity).
