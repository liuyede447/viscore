## Background

A robot dog has to locate and clear every interference source as fast as possible, with a bearing error of ±1° and an unknown number of sources. Bearings are noisy, the source count is unknown, and sometimes no directional signal is received at all. Estimating a single most-likely point is unreliable; the localisation accuracy has to be proven sufficient before going to clear a source.

## What the system does

- Maintains the set of all positions consistent with the bearings
- Uses the size of that set to decide whether a source has been located
- Plans measurement stations and the clearing route, adding measurements when the evidence is not enough

## My work

- **Set-based localisation**: contributed to the set localisation model, which turns each bearing wedge into an intersection of half-planes and uses the diameter of the feasible region as the criterion for "located".
- **Optimality certification**: contributed to the Q2 branch-and-bound minimax model and the numerical optimality certification over 24 configurations.
- **Route comparison**: contributed to the Q3 scheme of eight stations plus en-route extra measurements, compared by bootstrap on 168 paired scenarios.
- **Code and tests**: contributed to more than two hundred supporting scripts and pytest tests, rehearsed on the official simulator.

## Problems and fixes

**When is it safe to go and clear?** Instead of estimating a point, the diameter of the feasible region acts as a certificate: a source counts as located only when the diameter is small enough, and otherwise measurement continues. Every decision is bound by that certificate.

## Results

- Third Prize, Sichuan Province.
- All sources cleared in all 6 official test rounds: 290.98 s per source on average for Q3, 470.53 s per source for Q4.
- Q2 optimality gap ≤ 0.02 m (24 of 24); en-route extra measurements save 16.36 s per source on average (5.46%, bootstrap 95% interval 12.70–20.25 s).

## Retrospective

- Before the contest we set up a modelling workflow (a problem-handling protocol, a division-of-work contract and a final-review checklist). During the contest the supporting code grew to more than two hundred scripts, too many for the paper itself, so all of it went into the supplementary material.
