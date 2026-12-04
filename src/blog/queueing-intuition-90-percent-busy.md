---
title: "Queueing intuition: why a 90%-busy workshop has huge waits"
uploadDate: "2026-12-03"
category: "learning-notes"
tags: ["Operations research", "Queueing theory", "Simulation", "Python"]
summary: "One machine, jobs arriving at random. Going from 80% to 90% busy more than doubles the average wait (4 h → 9 h). Theory, an in-browser simulation, and a Python check."
cover: "/images/blog/queueing/wait-vs-utilisation.png"
coverAlt: "Average wait vs utilisation for one machine with 1-hour average jobs: the M/M/1 formula, the fixed-length case, and a 400k-job simulation per point."
---

# Queueing intuition: why a 90%-busy workshop has huge waits

A small sign workshop has one CNC router. Jobs arrive at random and take an hour on average. The owner looks at the machine log, sees it's idle 20% of the time, and concludes there's room for more work.

There is room. But the cost of filling it is far from linear. The average job already waits **4 hours** in the queue at 80% busy; at 90% it waits **9 hours**; at 95%, **19 hours**. Nothing about the machine changed. Only the utilisation did.

This is a *learning note*: the standard theory, a simulation you can play with, and a short Python check whose output is pasted below.

## The model

Single-server queue, first come first served:

- jobs arrive at random at rate **λ** per hour (a Poisson process: exponential gaps between arrivals),
- the machine finishes jobs at rate **μ** per hour (mean job length 1/μ),
- utilisation **ρ = λ / μ** is the fraction of time the machine is busy. It has to stay below 1, or the queue grows without limit.

For exponential job lengths (the **M/M/1** queue) the mean wait in queue is

  **Wq = ρ / (μ − λ) = ρ/(1 − ρ) · (1/μ)**

The term that matters is **ρ/(1 − ρ)**. At ρ = 0.5 it is 1. At 0.8 it's 4, at 0.9 it's 9, at 0.95 it's 19, at 0.99 it's 99. Every step closer to 100% costs more than the last one.

**Why, intuitively?** Waiting comes from arrivals bunching up, and an idle machine is the only way to absorb a bunch. At 50% busy the machine is idle half the time and a bunch clears quickly. At 95% it's idle 5% of the time, so each random bunch takes a long time to clear, and the next bunch often arrives before it has.

## Variability is the other dial

Job lengths are rarely exponential. For general job lengths with exponential arrivals (**M/G/1**), the Pollaczek–Khinchine formula is exact, and Kingman's approximation extends it to general arrivals:

  **Wq ≈ (CVₐ² + CVₛ²)/2 · ρ/(1 − ρ) · (1/μ)**

where CVₐ and CVₛ are the coefficients of variation (standard deviation ÷ mean) of the gaps between arrivals and of the job lengths. Poisson arrivals have CVₐ = 1. So with arrivals unchanged:

- exponential jobs (CVₛ = 1): factor (1 + 1)/2 = 1, the M/M/1 result;
- perfectly predictable jobs (CVₛ = 0, **M/D/1**): factor 1/2. **Half the wait**, at the same utilisation.

Two levers, then: run the machine less busy, or make the work less variable (standard job sizes, splitting the occasional 6-hour monster, batching similar jobs). Both show up multiplied together in the same formula.

Little's law ties waiting time to the number of jobs on the floor: **L = λ · W**. At ρ = 0.9 with 1-hour jobs, λ = 0.9 jobs/h and Wq = 9 h, so on average **8.1 jobs** are sitting in the queue.

## Play with it

The simulation below runs the same queue live in your browser: Poisson arrivals, gamma-distributed job lengths with the CV you choose (CV = 0 gives fixed 1-hour jobs), mean job length 1 h. The dot is the simulation's running average wait, the line is the formula. Drag utilisation from 0.80 to 0.95 and watch the queue. Use *Fast-forward* to let the average settle; near ρ = 0.95 it takes a while, which is a lesson in itself.

<iframe src="/demos/queueing-sim/index.html" title="Queueing simulation: one machine, random jobs" height="680"></iframe>

If the embed doesn't load, [open the simulation on its own page](/demos/queueing-sim/index.html). It's one HTML file with no external libraries; the random generator is seeded (default seed 42), so *Reset* gives a new seed and the label shows which one.

## Checking the formulas with Python

The formulas are textbook results, but I wanted to see them come out of a simulation I wrote. The Lindley recursion gives each job's wait directly from the previous one:

  **W(n+1) = max(0, W(n) + S(n) − A(n+1))**

where S is a service time and A the gap to the next arrival. Simplified from the script (which also handles gamma-distributed jobs):

```python
def sim(rho, cs, seed):
    rng = np.random.default_rng(seed)
    A = rng.exponential(1 / (rho * MU), N)                 # gaps between arrivals
    S = rng.exponential(1 / MU, N) if cs == 1 else np.full(N, 1 / MU)
    w, W = 0.0, np.empty(N)
    for n in range(N):
        W[n] = w
        if n + 1 < N:
            w = max(0.0, w + S[n] - A[n + 1])
    return W[WARMUP:].mean()
```

Parameters: 400,000 jobs per replication, the first 20,000 discarded as warm-up, 5 replications (seeds 11–15), mean job length 1 h. Runtime 23 s on a laptop CPU. Output, unedited:

| ρ | model | theory Wq (h) | simulated mean (h) | sd over 5 seeds | error |
|---:|---|---:|---:|---:|---:|
| 0.50 | M/M/1 | 1.000 | 1.002 | 0.005 | +0.2% |
| 0.50 | M/D/1 | 0.500 | 0.499 | 0.002 | −0.1% |
| 0.70 | M/M/1 | 2.333 | 2.344 | 0.013 | +0.5% |
| 0.70 | M/D/1 | 1.167 | 1.167 | 0.006 | −0.0% |
| 0.80 | M/M/1 | 4.000 | 4.013 | 0.053 | +0.3% |
| 0.80 | M/D/1 | 2.000 | 1.999 | 0.014 | −0.0% |
| 0.90 | M/M/1 | 9.000 | 9.106 | 0.136 | +1.2% |
| 0.90 | M/D/1 | 4.500 | 4.543 | 0.083 | +0.9% |
| 0.95 | M/M/1 | 19.000 | 20.128 | 0.693 | +5.9% |
| 0.95 | M/D/1 | 9.500 | 9.679 | 0.266 | +1.9% |

Two things to notice:

1. Fixed-length jobs (M/D/1) wait half as long as exponential ones at every utilisation, exactly as the formula says.
2. The simulation gets *noisier* as ρ → 1. Even with 380,000 measured jobs per run, the M/M/1 estimate at 0.95 is 5.9% high, with a spread across seeds of 0.69 h. Near full utilisation, waits are strongly correlated from one job to the next (one long bunch affects hundreds of later jobs), so a run contains far fewer independent observations than it has jobs. A real workshop at 95% has the same problem: its weekly average wait jumps around a lot, because the system remembers its bad weeks.

## What this means for a workshop

- **"We're only 85% busy" is not spare capacity for free.** On the M/M/1 curve, going from 85% to 95% multiplies the average wait from 5.7 h to 19 h (ρ/(1 − ρ) goes from 5.7 to 19).
- **Quoting lead times from average load is wrong in a predictable direction.** Load says "1 hour of work per job"; the queue says "1 hour plus a wait that grows like ρ/(1 − ρ)".
- **Cutting variability is often cheaper than buying capacity.** With Poisson arrivals the wait scales with (1 + CVₛ²)/2: taking CVₛ from 1 to 0.5 cuts it by 37.5%, and perfectly predictable jobs halve it, without adding a machine.

## Limits of this model

Real workshops break the assumptions: work hours aren't continuous, urgent jobs jump the queue, arrivals aren't Poisson (Monday mornings, seasonal peaks), and several machines share jobs between them. All of this changes the numbers. It doesn't change the shape: waiting still blows up as utilisation approaches 1, which is why the shape is worth remembering. Shift hours, rush-job priorities and a second machine are in the follow-up [discrete-event simulation note](/blog/discrete-event-simulation-second-machine); multi-server queues (Erlang C) are a natural next one.

The Python check script is available on request.
