---
title: O2O 分配稳定性审计工具
subtitle: 只读重放检测器训练中的标签分配状态
titleEn: "O2O Assignment Stability Audit"
summaryEn: "A read-only replay tool that audits label-assignment states during detector training: 29,724 trajectories over 300 images and 7,431 objects, 6/6 injected faults caught."
summary: "只读审计工具：重放检测器训练过程中的标签分配，检查每个目标的分配是否稳定。"
problem: "目标被分配给哪个预测、分配稳不稳定，藏在训练循环内部，平时看不到，却会影响极小目标的检测效果。"
contributions:
  - "不修改训练流程，只读重放分配状态，记录每个目标的分配轨迹"
  - "设计变异测试，人为注入 6 类错误，验证审计工具本身"
  - "代码在 Zenodo 归档"
outcome:
  - "300 张图、7,431 个目标上得到 29,724 条分配轨迹"
  - "注入的 6 类错误全部检出"
  - "Zenodo 概念 DOI 可引用"
period: "2026"
status: completed
domains: [vision]
role: 独立开发
stack: [Python, PyTorch, 变异测试, Zenodo]
featured: false
order: 9
verified: true
metrics:
  - value: 29,724
    label: 审计轨迹
    context: 300 张图、7,431 个目标
  - value: 6 / 6
    label: 变异测试
    context: 人为注入的 6 类错误全部被检出
links:
  - label: Zenodo 归档
    href: https://doi.org/10.5281/zenodo.22478276
---

## 问题

极小目标检测里，一个目标在训练过程中被分配给哪个预测、分配是否稳定，会影响最终效果。但这个状态藏在训练循环内部，平常看不到。

## 方案

在不修改训练过程的前提下，只读地重放分配状态，记录每个目标在训练中的分配轨迹。工具本身也需要被验证：做了变异测试，人为注入 6 类错误，确认审计都能检出。

## 结果

在 300 张图、7,431 个目标上得到 29,724 条分配轨迹。代码在 Zenodo 归档，有 DOI。
