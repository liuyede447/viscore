---
title: TinyLens
titleEn: TinyLens
summary: "检测模型诊断工具：读取 YOLO 训练结果，指出模型错在哪类、多大的目标上。"
summaryEn: "A diagnostic tool for detection models: it reads YOLO training results and shows which classes and object sizes the model gets wrong."
contributions:
  - "对齐比较多次实验的 mAP 和 PR 曲线"
  - "按漏检、误检拆分错误样本并导出，指导下一轮调整"
contributionsEn:
  - "Aligned and compared mAP and PR curves across multiple experiments"
  - "Split error samples into misses and false detections and exported them to guide the next round of changes"
outcome:
  - "V1.0 完成，用在小目标检测的实验分析里"
outcomeEn:
  - "V1.0 is complete and used in the analysis of the small-object detection experiments"
period: "2026.07"
periodEn: "Jul 2026"
status: completed
category: vision-edge
tier: more
domains: [vision, software]
role: 独立开发
roleEn: Sole developer
stack: [Python, Ultralytics]
order: 15
verified: true
links: []
---

## 项目背景

训练完通常只看到一个 mAP。做小目标实验要比较多次训练，还要分清是漏检还是误检，手工翻文件很慢。

## 系统功能

- 多次实验的 mAP、PR 曲线对齐比较
- 按 TP / FP / FN 拆分错误样本并导出

## 我负责的工作

- 解析 YOLO 训练产物，统一对齐多次实验的指标和曲线。
- 按 TP / FP / FN 拆分错误样本并导出，用来指导下一轮数据和阈值调整。

## 结果

- V1.0 完成，用在小目标检测的实验分析里。
