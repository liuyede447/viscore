## Background

In tiny-object detection, which prediction an object is assigned to during training, and whether that assignment is stable, affects the final result. That state is hidden inside the training loop and normally cannot be seen.

## What the system does

- Replays assignment state during training, read-only
- Records the assignment trajectory of every object

## My work

- **Audit**: froze a YOLO26s checkpoint, moved only the centre of one focal object, and replayed the native O2M (Top-10) and O2O (Top-7 → conflict resolution → Top-1) assignment read-only, recording each object's assignment trajectory without updating any weights.
- **Stress definitions**: compared a fixed 1-pixel nudge with an equivalent edge length that scales with object size, scanning four directions on a fine 1/1024-pixel grid, with confidence intervals from an image-clustered bootstrap.
- **Verifying the tool itself**: designed mutation tests that inject 6 kinds of error on purpose and confirmed the audit tool detects every one.

## Results

- 29,724 assignment trajectories over 300 images and 7,431 objects.
- All 6 kinds of injected error were detected.
- The code is archived on Zenodo with a citable DOI; the reproducibility package includes 4 checkpoints and the full fine-grid curve.
- The research question, qualitative findings and limits are on the [research page](/research#assignment-stability).
