---
title: CLIP 测试时适应的读写时序
titleEn: Read–Write Timing in CLIP Test-Time Adaptation
summary: '研究 CLIP 测试时适应里，"先更新再预测"为什么比"先预测"高这么多。'
summaryEn: "A study of why update-first scores so much higher than predict-first in CLIP test-time adaptation."
contributions:
  - "搭建 8 个数据集 × 3 种骨干的评测环境，并复现论文基线"
  - "设计对照实验，把两种可能的解释拆开验证"
contributionsEn:
  - "Built an evaluation setup covering 8 datasets × 3 backbones and reproduced the paper baseline"
  - "Designed a controlled experiment that separates the two possible explanations and tests each"
outcome:
  - "ImageNet-V2 上差距为 11.28 个百分点，对照实验表明差距几乎全部来自测试样本先写入缓存"
  - "研究中，尚无稿件"
outcomeEn:
  - "The gap on ImageNet-V2 is 11.28 percentage points, and the control shows almost all of it comes from the test sample being written to the cache first"
  - "Research in progress; no manuscript yet"
period: "2026.10 – 至今"
periodEn: "Oct 2026 – present"
status: exploration
category: modeling-research
tier: more
domains: [ai, vision]
role: 独立研究
roleEn: Independent research
stack: [Python, PyTorch, CLIP ViT-B/16, CLIP ViT-L/14, SigLIP]
order: 17
verified: true
metrics:
  - value: +11.28 pp
    label: 先更新 − 先预测
    labelEn: Update-first minus predict-first
    context: ImageNet-V2；这是读写顺序带来的差，不是方法提升
    contextEn: ImageNet-V2; a difference caused by read–write order, not a method improvement
  - value: ≤ 0.02 pp
    label: REFRESH 对照与先预测之差
    labelEn: REFRESH control vs predict-first
    context: 只刷新读出、不让当前样本写入缓存
    contextEn: Readout refreshed, current sample not written to the cache
links: []
---

## 项目背景

研究免训练的 CLIP 在线测试时适应。同一方法，先更新（UF）往往比先预测（PF）高出许多，常见解释是读出混合更好。这个解释是否成立，没有受控实验回答过。

## 我负责的工作

- **评测环境**：搭建 8 个数据集 × 3 种骨干的评测环境，数据全部校验。骨干为 CLIP ViT-B/16、ViT-L/14 和 SigLIP。
- **复现基线**：EuroSAT 零样本 42.11%，与 TPT 论文报告的 42.01% 一致。
- **对照实验**：设计 REFRESH 对照，读出照常刷新，但不让当前样本写进缓存，把两种解释拆开。

## 难点与解决

**方法改进没有成功。** 先试了五条方法改进路线：检验记忆表示是否必要、教师–学生、交叉拟合的局部分支、重审缓存与读出规则、免训练异常检测。每条都先写好通过判据再跑，结果都没达到，于是如实判定未通过，转向研究这个评测问题本身。

## 结果

- ImageNet-V2 上 UF 比 PF 高 11.28 个百分点，而 REFRESH 与 PF 相差不超过 0.02 个百分点：差距几乎全部来自测试样本先把自己写进缓存。
- 研究进行中，尚无稿件。

## 复盘

- 机制的量化分析还没做完。
- 本地用的是预存的单视图特征，官方在分布外数据上还用了 63 个增强视图，所以只能算对齐官方代码的复现，不是完整复现。
- 更完整的问题、对照和负结果写在[研究页](/research#clip-tta)。
