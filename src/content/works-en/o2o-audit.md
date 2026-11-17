## Background

In tiny-object detection, which prediction an object is assigned to during training, and whether that assignment is stable, affects the final result. That state is hidden inside the training loop and normally cannot be seen.

## What the system does

- Replays assignment state during training, read-only
- Records the assignment trajectory of every object

## My work

- **Audit**: replayed the assignment state read-only, without modifying the training process, and recorded each object's assignment trajectory.
- **Verifying the tool itself**: designed mutation tests that inject 6 kinds of error on purpose and confirmed the audit tool detects every one.

## Results

- 29,724 assignment trajectories over 300 images and 7,431 objects.
- All 6 kinds of injected error were detected.
- The code is archived on Zenodo with a citable DOI.
