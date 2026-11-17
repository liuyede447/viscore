---
title: O2O 分配稳定性审计工具
titleEn: O2O Assignment-Stability Audit Tool
summary: "只读审计工具：重放检测器训练中的标签分配，检查每个目标的分配是否稳定。"
summaryEn: "A read-only audit tool: it replays label assignment during detector training and checks whether each object's assignment is stable."
contributions:
  - "不改训练流程，只读记录每个目标的分配轨迹"
  - "人为注入 6 类错误，验证审计工具本身是否可靠"
contributionsEn:
  - "Recorded each object's assignment trajectory read-only, without changing the training process"
  - "Injected 6 kinds of error on purpose to verify that the audit tool itself is reliable"
outcome:
  - "注入的 6 类错误全部检出"
  - "代码在 Zenodo 归档，可引用"
outcomeEn:
  - "All 6 kinds of injected error were detected"
  - "Code is archived on Zenodo and citable"
period: "2026"
periodEn: "2026"
status: completed
category: modeling-research
tier: more
domains: [vision]
role: 独立开发
roleEn: Sole developer
stack: [Python, PyTorch, 变异测试]
stackEn: [Python, PyTorch, Mutation testing]
order: 16
verified: true
metrics:
  - value: 29,724
    label: 分配轨迹
    labelEn: Assignment trajectories
    context: 300 张图、7,431 个目标
    contextEn: 300 images, 7,431 objects
  - value: 6 / 6
    label: 变异测试
    labelEn: Mutation tests
    context: 人为注入的 6 类错误全部被检出
    contextEn: All 6 kinds of injected error were detected
links:
  - label: Zenodo 归档
    labelEn: Zenodo archive
    href: https://doi.org/10.5281/zenodo.22478276
  - label: GitHub 复现包
    labelEn: GitHub reproducibility package
    href: https://github.com/liuyede447/O2O_identity_audit
---

## 项目背景

极小目标检测里，一个目标在训练中被分配给哪个预测、分配稳不稳定，会影响最终效果，但这个状态藏在训练循环内部，平常看不到。

## 系统功能

- 只读重放训练中的分配状态
- 记录每个目标的分配轨迹

## 我负责的工作

- **审计**：冻结 YOLO26s 检查点，只移动一个焦点目标的中心，只读重放原生的 O2M（Top-10）与 O2O（Top-7 → 冲突消解 → Top-1）分配，记录每个目标的分配轨迹，不更新任何权重。
- **压力定义对照**：比较固定 1 像素和随目标尺寸缩放的等效边长两种挪动方式，四个方向按 1/1024 像素细网格扫描，用按图片聚类的 bootstrap 给置信区间。
- **验证工具本身**：设计变异测试，人为注入 6 类错误，确认审计工具都能检出。

## 结果

- 300 张图、7,431 个目标上得到 29,724 条分配轨迹。
- 注入的 6 类错误全部检出。
- 代码在 Zenodo 归档，有可引用的 DOI；复现包附 4 个检查点和完整细网格曲线。
- 研究问题、定性结论和局限写在[研究页](/research#assignment-stability)。
