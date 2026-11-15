---
title: 22 毫秒花在哪：Jetson 端侧检测的耗时拆分
description: Orin Nano Super 上测了三档功耗。端到端 22 ms 里，TensorRT 引擎只占 5 ms。
topic: 边缘部署
tags: [Jetson, TensorRT, 基准测试, 功耗]
created: 2026-06-06
updated: 2026-11-15
related: [letterbox-coordinate-remap]
---

## 结论先说

在 Jetson Orin Nano Super 的 MAXN 档，一帧端到端约 22 ms，其中 TensorRT 引擎推理只有 5 ms。预处理、NMS 和 Python 封装加起来约 17 ms，是引擎的三倍多。想再快，先换管线，不要先压模型。

## 测试平台

| 项 | 值 |
|---|---|
| 硬件 | Jetson Orin Nano Super Developer Kit |
| 系统 | L4T R36.4.3，Python 3.10.12 |
| 框架 | TensorRT 10.7.0，Ultralytics 8.3.59 |
| 引擎 | 在设备上导出，FP16，batch 1，640 输入 |

方法：225 张真实航拍图，预热 30 次，再计时 500 次。功耗读 `tegrastats` 的 `VDD_IN`，这是整板输入功率，包含载板和外设，不是 GPU 单独的功耗。

```bash
sudo nvpmodel -m 0        # 0 = 15W，1 = 25W，2 = MAXN_SUPER
sudo jetson_clocks        # 锁到该档最高频率
tegrastats --interval 1000 | tee power.log
```

## 耗时拆分（MAXN）

| 阶段 | YOLO26n ms | QPC-S ms |
|---|---:|---:|
| 预处理 | 5.738 | 5.724 |
| TensorRT 推理 | 5.135 | 4.953 |
| NMS | 3.149 | 3.175 |
| 三段合计 | 14.022 | 13.852 |
| 端到端 | 22.280 | 22.078 |

三段相加和端到端差了约 8.3 ms，这部分是 Ultralytics 的 Python 层开销，基准脚本里单独记录了。写论文或报告时，如果只列三段，读者加起来对不上总数，一定会问，最好单独列一行。

## 功耗档位怎么选

能效最高的是 15 W 档（5.51 FPS/W），MAXN 最快但能效最低（4.90 FPS/W）。15 W 档还有一个现象：基线模型 P95 比平均值高 7 ms，低功耗下偶发慢帧明显变多。对实时控制来说，P95 比平均值更重要。

## 两块板子不要混

这页是 Orin Nano Super。另一个项目里的 7.9 ms 是 Orin NX Super 上 YOLOv8-face 的纯引擎时间。模型、硬件、口径都不同，不能放在一起比较。
