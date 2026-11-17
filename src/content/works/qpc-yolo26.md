---
title: QPC-YOLO26 无人机小目标检测
titleEn: QPC-YOLO26, Small-Object Detection for UAV Imagery
summary: "针对无人机航拍小目标，不改网络结构改进定位损失，并在 Jetson 上做三档功耗基准。"
summaryEn: "For small objects in UAV imagery: an improved localisation loss with the network structure unchanged, plus a three-power-mode benchmark on a Jetson."
challenge: "航拍目标大多小于 32×32 像素，偏几个像素 IoU 就大幅波动；端侧算力有限，不能靠加大模型。"
challengeEn: "Most aerial targets are under 32×32 pixels, so a few pixels of offset swing the IoU widely; on-device compute is limited, so a bigger model is not an option."
contributions:
  - "设计只改训练损失、不改推理结构的方法，端侧部署不用重新适配"
  - "补做迁移实验和对照模型，没有增益的场景也照实记录"
  - "在 Orin Nano Super 上测三档功耗的延迟与能效，拆出约 8.3 ms 的 Python 封装开销"
contributionsEn:
  - "Designed a method that changes only the training loss and leaves the inference graph alone, so on-device deployment needs no re-adaptation"
  - "Added transfer experiments and a comparison model, and recorded the cases with no gain as they were"
  - "Measured latency and efficiency in three power modes on an Orin Nano Super and isolated about 8.3 ms of Python wrapper overhead"
outcome:
  - "MAXN 档 47.98 FPS、P95 23.85 ms（FP16，225 张图）"
  - "代码开源"
outcomeEn:
  - "47.98 FPS and 23.85 ms P95 in MAXN mode (FP16, 225 images)"
  - "Code is open source"
period: "2026.03 – 2026.05"
periodEn: "Mar – May 2026"
status: exploration
category: vision-edge
tier: featured
domains: [vision, ai]
role: 独立完成（方法、实验、端侧评测）
roleEn: Sole author (method, experiments, on-device evaluation)
stack: [PyTorch, Ultralytics, YOLO26n, VisDrone, UAVDT, TensorRT 10.7, Jetson Orin Nano Super]
order: 6
verified: true
metrics:
  - value: 47.98 FPS
    label: MAXN 档吞吐
    labelEn: Throughput, MAXN mode
    context: QPC-S · Jetson Orin Nano Super · FP16 · 225 张航拍图，预热 30 次后计时 500 次
    contextEn: QPC-S · Jetson Orin Nano Super · FP16 · 225 aerial images, 500 timed runs after 30 warm-up runs
  - value: 23.85 ms
    label: P95 延迟
    labelEn: P95 latency
    context: 同上，MAXN 档
    contextEn: Same setup, MAXN mode
  - value: 5.51 FPS/W
    label: 最高能效
    labelEn: Best efficiency
    context: 15 W 档，功耗取整板输入功率
    contextEn: 15 W mode; power is whole-board input power
links:
  - label: GitHub 仓库
    labelEn: GitHub repository
    href: https://github.com/liuyede447/QPC-YOLO26
---

## 项目背景

无人机俯拍画面里大量目标小于 32×32 像素，几个像素的偏移就会让 IoU 剧烈变化。端侧板子的算力和功耗很紧，改检测头、加多尺度分支这类方案代价太高。

## 系统功能

- 训练阶段：替换定位损失，对小目标做质量感知加权
- 评测阶段：小目标专属指标、阈值网格标定、跨数据集迁移
- 部署阶段：TensorRT FP16 引擎，在三档功耗下测延迟、功耗和能效

## 我负责的工作

- **方法**：设计运行时替换的定位损失加权，权重 w = min(exp(1 − CIoU), λ)，框越差权重越大，λ 给上限；权重项不回传梯度。推理时网络拓扑完全不变（2.6110 M 参数、6.5 GFLOPs，与 YOLO26n 相同），端侧部署不用重新适配，延迟也不会变。
- **评测**：自写 32 px 以下小目标的指标脚本；做置信度阈值 × NMS IoU 的网格标定；补做 UAVDT 迁移实验和 YOLO11n 对照，没有增益的场景照实写进结果。
- **端侧基准**：在 Orin Nano Super 上测 15 W / 25 W / MAXN 三档的平均延迟、P95、功耗和能效，功耗取整板输入功率。
- **耗时拆解**：把端到端 22 ms 拆成预处理、推理、NMS 和封装开销。

## 难点与解决

**两个模型延迟差一点点，算不算更快？** 两个模型网络结构相同，平均延迟差 0.3 到 2.0 ms。我把它判为测量波动内的持平，不写成"更快"。

**瓶颈在哪里？** MAXN 档把 22 ms 拆开：预处理 5.7 ms，TensorRT 推理 5.0 ms，NMS 3.2 ms，剩下约 8.3 ms 是 Python 封装开销。引擎只占四分之一，继续压模型收益很小。

## 结果

- MAXN 档 47.98 FPS，P95 23.85 ms（QPC-S，FP16，225 张航拍图，预热 30 次后计时 500 次）。
- 15 W 档能效最高，5.51 FPS/W。
- 代码在 GitHub 开源。

## 复盘

- 耗时拆解得出的结论是：换 C++ 管线、把预处理放到 GPU 上，比继续压模型更划算。这直接影响了后来[工业相机链路](/works/jetson-industrial)的写法。

## 技术记录

Jetson Orin Nano Super 上，YOLO26n 与 QPC-S 各跑三档功耗：

| 档位 | 模型 | 平均 ms | P95 ms | FPS | 功耗 W | FPS/W |
|---|---|---:|---:|---:|---:|---:|
| 15 W | YOLO26n | 28.457 | 35.720 | 35.140 | 6.895 | 5.10 |
| 15 W | QPC-S | 26.495 | 28.434 | 37.743 | 6.853 | 5.51 |
| 25 W | YOLO26n | 26.710 | 30.790 | 37.439 | 7.272 | 5.15 |
| 25 W | QPC-S | 26.213 | 28.202 | 38.149 | 7.199 | 5.30 |
| MAXN | YOLO26n | 21.178 | 24.121 | 47.218 | 9.900 | 4.77 |
| MAXN | QPC-S | 20.842 | 23.850 | 47.981 | 9.800 | 4.90 |

MAXN 档端到端 22 ms 的拆解：预处理 5.7 ms，TensorRT 推理 5.0 ms，NMS 3.2 ms，Python 封装约 8.3 ms。
