---
title: CLIP 测试时适应的读写时序
subtitle: 免训练在线 TTA：先更新还是先预测，差距从哪来
titleEn: "Read/Write Order in Training-free CLIP Test-time Adaptation"
summaryEn: "Across 8 benchmarks and 3 backbones, updating the cache before predicting beats predicting first by 11.28 pp on ImageNet-V2. A REFRESH control that refreshes the read-out without self-writing stays within 0.02 pp of predict-first, so the gap comes from the test sample writing itself into the cache, not from a better method."
period: "2026.10 – 至今"
status: exploration
domains: [ai, vision]
role: 独立研究
stack: [Python, PyTorch, CLIP ViT-B/16, CLIP ViT-L/14, SigLIP, DINOv2, CUDA]
featured: false
order: 7
verified: true
metrics:
  - value: +11.28 pp
    label: 先更新 − 先预测
    context: ImageNet-V2，10,000 张；这是读写顺序带来的差，不是方法提升
  - value: ≤ 0.02 pp
    label: REFRESH 对照与先预测之差
    context: 只刷新读出、不让当前样本写入缓存
links: []
---

## 问题

在线、免训练的 CLIP 测试时适应方法会维护一个原型缓存。同一个方法，"先用当前样本更新缓存再预测"（UF）往往比"先预测再更新"（PF）高不少。常见解释是读出时的混合更好。这个解释对不对？

## 做法

- 8 个数据集全部校验过（ImageNet-A / R / V2 / Sketch、EuroSAT、Food101、Aircraft、Cars 等），骨干用 CLIP ViT-B/16、CLIP ViT-L/14、SigLIP-B/16。
- 先复现基线：EuroSAT 零样本准确率 42.11%，TPT 论文报告 42.01%，对得上。
- 设计了一个 REFRESH 对照：读出状态照常刷新，但不让当前样本写进缓存。

## 发现

ImageNet-V2 上 UF 比 PF 高 11.28 个百分点，而 REFRESH 和 PF 的差不超过 0.02 个百分点。也就是说，UF 的优势几乎全部来自当前测试样本先把自己写进了缓存，再被自己读出来，而不是读出机制更好。

## 状态

研究中，还没有稿件。2026 年 10 月到 11 月试过五条方法改进路线，都没达到预先定好的判据，于是转成做这个"读写时序"的评测问题。机制的量化分析还没做完。

在 RTX 5060（8 GB）上做全部实验，环境 torch 2.8 + CUDA 12.9。
