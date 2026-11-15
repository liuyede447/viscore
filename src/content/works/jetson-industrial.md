---
title: 工业相机实时检测链路
subtitle: 海康 USB3 工业相机 → TensorRT FP16 → 原图坐标，全程 C++
titleEn: "Real-time Industrial Camera Detection Pipeline"
summaryEn: "A C++ pipeline from a Hikvision USB3 industrial camera to TensorRT FP16 inference and back to source-image coordinates on a Jetson Orin NX Super; the engine alone runs in 7.9 ms (trtexec)."
summary: "在 Jetson Orin NX Super 上用 C++ 搭一条工业相机实时检测链路：取流 → 预处理 → TensorRT 推理 → 坐标回映 → 画框。"
problem: "工业相机不是 UVC 设备，OpenCV 打不开；Python 原型离长时间稳定运行的端侧系统差很远，检测框还要从 640×640 灰边图准确换算回 1440×1080 原图。"
contributions:
  - "刷写 JetPack 6.2，配置 CUDA 与 Docker GPU 运行时，从零搭好端侧环境"
  - "基于海康 MVS SDK 用 C++ 写取流模块，相机帧直接进 OpenCV Mat"
  - "YOLOv8-face 导出 ONNX，在目标板上用 trtexec 生成 FP16 引擎"
  - "实现 letterbox 预处理与坐标反算，定位并修复“padding / scale 顺序”和“按通道读输出张量”两个导致框偏移的错误"
  - "排查容器内 torchvision 被覆盖导致 CUDA NMS 缺失的问题，锁定与 JetPack 匹配的版本"
outcome:
  - "TensorRT FP16 纯引擎推理 7.9 ms（trtexec 口径）"
  - "取流到画框的整条链路在 C++ 中实时运行"
  - "剖析出瓶颈在 CPU 预处理而不在引擎，下一步迁到 GPU 并拆成流水线"
period: "2026.07 – 2026.08"
status: completed
domains: [vision, ai]
role: 独立完成
stack: [Jetson Orin NX Super, JetPack 6.2, TensorRT 10, C++, OpenCV, 海康 MVS SDK, Docker]
featured: true
order: 1
verified: true
metrics:
  - value: 7.9 ms
    label: 纯引擎推理
    context: YOLOv8-face · TensorRT FP16 · Orin NX Super · trtexec 口径，不含取流和前后处理
links: []
---

## 问题

模型在 Python 里跑通，离一个能长时间工作的端侧视觉系统还差很远。工业相机不是 UVC 设备，`cv2.VideoCapture` 打不开，得走厂商 SDK；模型输入是 640 × 640 的灰边图，相机给的是 1440 × 1080，坐标要换算回去；板子本身也要从刷机开始配。

## 方案

- 板子刷 JetPack 6.2，配好 CUDA 和 Docker GPU 运行时。
- 用海康 MVS SDK 写 C++ 取流模块，相机帧直接进 OpenCV `Mat`。
- YOLOv8-face 导出 ONNX，在目标板上用 `trtexec` 生成 FP16 引擎（引擎和设备绑定，不能在别的机器上生成）。
- 预处理做 letterbox：等比缩放后上下补灰边。推理后先减 padding 再除缩放比，把框还原到原图坐标，再夹到图像边界内。

## 难点

**坐标反算的两个坑。** 一是减 padding 和除 scale 的顺序，反了框会整体偏；二是输出张量 `[1, 5, 8400]` 按通道排布，第 i 个候选的置信度在 `output[4 * N + i]`，按 `[N, 5]` 去读，现象同样是框乱飞。两个错误长得一样，排查时要分开验证。完整推导写在笔记 [letterbox 坐标反算](/garden/letterbox-coordinate-remap)，实验室里也做了一个[可以拖动的版本](/lab/letterbox)。

**容器里的 CUDA NMS 缺失。** 镜像里的 `torchvision` 被另一个包覆盖成不带 CUDA 算子的版本，NMS 报错。锁定和 JetPack 匹配的版本后恢复。

## 结果

整条链路打通：相机取流、预处理、TensorRT 推理、坐标反算、画框，全部在 C++ 里实时运行。纯引擎推理 7.9 ms。

## 还没做完的

- 预处理是 CPU 上的三重循环，取图、推理、显示串在一个线程里。耗时剖析显示瓶颈不在引擎，下一步是把预处理搬到 GPU，并拆成流水线。
- 没有留下"偏了多少像素"的定量记录，排查表是按代码结构整理的。
- 软/硬触发和外部传感器联动还没做。
