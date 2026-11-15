---
title: TinyLens
subtitle: 读 YOLO 训练产物，回答"模型到底错在哪"
period: "2026.07"
status: completed
track: vision
role: 独立开发
stack: [Python, Ultralytics, mAP / PR 分析]
featured: false
order: 8
verified: true
metrics: []
links: []
---

## 问题

训练完一个检测模型，看到的通常只有一个 mAP。做小目标实验时需要比较多次训练，还要知道错误集中在哪类目标、多大尺寸、是漏检还是误检。

## 方案

TinyLens 直接解析 YOLO 的训练产物：多个实验的 mAP 和 PR 曲线对齐比较，按 TP / FP / FN 拆分错误样本并导出，用来指导下一轮数据和阈值调整。

## 结果

V1.0 完成，用在小目标检测的实验分析里。
