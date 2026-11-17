## Background

This studies training-free online test-time adaptation for CLIP. For the same method, update-first (UF) often scores far higher than predict-first (PF), and the usual explanation is that the readout mixes better. No controlled experiment had tested whether that explanation holds.

## My work

- **Evaluation setup**: built an evaluation environment covering 8 datasets × 3 backbones, with all data verified.
- **Baseline reproduction**: 42.11% zero-shot on EuroSAT, consistent with the 42.01% reported in the TPT paper.
- **Controlled experiment**: designed the REFRESH control, in which the readout is refreshed as usual but the current sample is not written into the cache, separating the two explanations.

## Problems and fixes

**The method improvements did not work.** I first tried five routes to improve the method. None met the criteria fixed in advance, so I recorded them as failed and turned to studying the evaluation question itself.

## Results

- On ImageNet-V2, UF is 11.28 percentage points above PF, while REFRESH differs from PF by no more than 0.02 percentage points: almost the whole gap comes from the test sample writing itself into the cache first.
- Research in progress; no manuscript yet.

## Retrospective

- The quantitative analysis of the mechanism is not finished.
