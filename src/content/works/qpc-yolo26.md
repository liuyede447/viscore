---
title: QPC-YOLO26 无人机小目标检测
subtitle: 不改网络结构的定位损失加权，加一套 Jetson 三档功耗基准
titleEn: "QPC-YOLO26: Small-object Detection for Drone Imagery"
summaryEn: "A localisation-loss weighting that leaves the YOLO architecture unchanged, plus a three-power-mode Jetson benchmark: 47.98 FPS and 23.85 ms P95 at MAXN on Orin Nano Super, best efficiency 5.51 FPS/W at 15 W."
summary: "面向无人机航拍小目标，在不改 YOLO26n 网络结构的前提下做质量感知的定位损失加权，并在 Jetson Orin Nano Super 上做三档功耗基准。"
problem: "航拍图里大量目标小于 32×32 像素，几个像素的偏移就让 IoU 剧烈变化；端侧算力和功耗紧，改检测头、加分支代价太高。"
contributions:
  - "设计运行时替换的定位损失加权，推理拓扑不变，端侧部署无需重新适配"
  - "自写 32 px 以下小目标专属指标脚本，做置信度阈值 × NMS IoU 网格标定"
  - "补做 UAVDT 迁移实验和 YOLO11n 对照，没有增益的场景照实记录"
  - "在 Orin Nano Super 上测 15 W / 25 W / MAXN 三档的延迟、P95、功耗与能效"
  - "拆解 22 ms 端到端耗时，定位出约 8.3 ms 的 Python 封装开销"
outcome:
  - "MAXN 档 47.98 FPS，P95 23.85 ms（FP16，225 张图，计时 500 次）"
  - "15 W 档能效 5.51 FPS/W"
  - "代码在 GitHub 开源"
period: "2026.03 – 2026.05"
status: exploration
domains: [vision, ai]
role: 独立完成（方法、实验、端侧评测）
stack: [PyTorch, Ultralytics, YOLO26n, VisDrone, UAVDT, TensorRT 10.7, Jetson Orin Nano Super]
featured: true
order: 2
verified: true
metrics:
  - value: 47.98 FPS
    label: MAXN 档吞吐
    context: QPC-S · Jetson Orin Nano Super · FP16 · 225 张航拍图，预热 30 次后计时 500 次
  - value: 23.85 ms
    label: P95 延迟
    context: 同上，MAXN 档
  - value: 5.51 FPS/W
    label: 最高能效
    context: 15 W 档，功耗取 tegrastats VDD_IN（整板输入功率）
links:
  - label: GitHub 仓库
    href: https://github.com/liuyede447/QPC-YOLO26
---

## 问题

无人机俯拍画面里大量目标小于 32 × 32 像素。这么小的框，几个像素的偏移就会让 IoU 剧烈变化，定位损失对它们格外敏感。端侧板子的算力和功耗又很紧，改检测头、加多尺度分支这类方案代价太高。

## 方案

在 YOLO26n 基线上做质量感知的定位损失加权，运行时替换损失函数，推理时的网络拓扑一点不动。这样端侧部署不用重新适配，延迟也不会变。

评测上自写了 32 px 以下小目标的专属指标脚本，做置信度阈值 × NMS IoU 的网格标定，补了 UAVDT 迁移实验和 YOLO11n 对照。没有带来增益的场景照实写进结果。

## 端侧基准

Jetson Orin Nano Super 上，YOLO26n 与 QPC-S 各跑三档功耗：

| 档位 | 模型 | 平均 ms | P95 ms | FPS | 功耗 W | FPS/W |
|---|---|---:|---:|---:|---:|---:|
| 15 W | YOLO26n | 28.457 | 35.720 | 35.140 | 6.895 | 5.10 |
| 15 W | QPC-S | 26.495 | 28.434 | 37.743 | 6.853 | 5.51 |
| 25 W | YOLO26n | 26.710 | 30.790 | 37.439 | 7.272 | 5.15 |
| 25 W | QPC-S | 26.213 | 28.202 | 38.149 | 7.199 | 5.30 |
| MAXN | YOLO26n | 21.178 | 24.121 | 47.218 | 9.900 | 4.77 |
| MAXN | QPC-S | 20.842 | 23.850 | 47.981 | 9.800 | 4.90 |

两个模型网络结构相同，平均延迟 0.3 到 2.0 ms 的差别应当视为测量波动内的持平，而不是"更快"。

## 最有用的发现

MAXN 档把端到端 22 ms 拆开：预处理 5.7 ms，TensorRT 推理 5.0 ms，NMS 3.2 ms，剩下约 8.3 ms 是 Ultralytics 的 Python 封装开销。引擎只占四分之一。继续压模型收益很小，换 C++ 管线、把预处理放到 GPU 上更划算。这个结论直接影响了后来[工业相机链路](/works/jetson-industrial)的写法。

## 状态

实验和开源代码已完成。论文的投稿状态以后在[研究页](/research)更新，这里不写尚未确认的结论。
