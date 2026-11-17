## Background

After training, the usual output is a single mAP figure. Small-object experiments need several training runs compared side by side, and misses have to be told apart from false detections; going through the files by hand is slow.

## What the system does

- Aligned comparison of mAP and PR curves across experiments
- Error samples split by TP / FP / FN and exported

## My work

- Parsed YOLO training artefacts and aligned the metrics and curves of multiple experiments in one view.
- Split error samples by TP / FP / FN and exported them, to guide the next round of data and threshold changes.

## Results

- V1.0 is complete and used in the analysis of the small-object detection experiments.
