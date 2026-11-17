---
title: 工业相机实时检测链路
titleEn: Real-Time Detection Pipeline for an Industrial Camera
summary: "在 Jetson Orin NX Super 上，用 C++ 打通工业相机到 TensorRT 检测的实时链路。"
summaryEn: "A real-time C++ pipeline on a Jetson Orin NX Super, from industrial-camera capture to TensorRT detection."
challenge: "工业相机 OpenCV 打不开，检测框还要从 640×640 的输入准确换算回 1440×1080 原图。"
challengeEn: "OpenCV cannot open the industrial camera, and boxes must be mapped accurately from the 640×640 input back to the 1440×1080 frame."
contributions:
  - "用海康 SDK 写 C++ 取流，接上 TensorRT 推理，整条链路实时运行"
  - "找出并修复两处让检测框整体偏移的坐标换算错误"
  - "剖析耗时，确认瓶颈在 CPU 预处理而不在模型"
contributionsEn:
  - "Wrote C++ capture on the Hikrobot SDK and connected it to TensorRT inference; the whole chain runs in real time"
  - "Found and fixed two coordinate-conversion errors that shifted every detection box"
  - "Profiled each stage and confirmed the bottleneck is CPU preprocessing, not the model"
outcome:
  - "纯引擎推理 7.9 ms（YOLOv8-face，FP16，trtexec 口径，不含取流和前后处理）"
outcomeEn:
  - "7.9 ms engine-only inference (YOLOv8-face, FP16, measured with trtexec; excludes capture, pre- and post-processing)"
period: "2026.07 – 2026.08"
periodEn: "Jul – Aug 2026"
status: completed
category: vision-edge
tier: featured
domains: [vision, ai]
role: 独立完成
roleEn: Sole developer
stack: [Jetson Orin NX Super, JetPack 6.2.2, TensorRT 10, C++, OpenCV, 海康 MVS SDK, Docker]
stackEn: [Jetson Orin NX Super, JetPack 6.2.2, TensorRT 10, C++, OpenCV, Hikrobot MVS SDK, Docker]
order: 1
verified: true
metrics:
  - value: 7.9 ms
    label: 纯引擎推理
    labelEn: Engine-only inference
    context: YOLOv8-face · TensorRT FP16 · Orin NX Super · trtexec 口径，不含取流和前后处理
    contextEn: YOLOv8-face · TensorRT FP16 · Orin NX Super · trtexec figure, excluding capture and pre/post-processing
links: []
---

## 项目背景

模型在 Python 里能跑通，离一个能长时间稳定运行的端侧视觉系统还差很远。这次的目标是在板子上用 C++ 把整条链路做成实时运行。约束有三条：工业相机不是 UVC 设备，OpenCV 打不开；模型输入是 640×640，相机原图是 1440×1080；板子要从刷机开始配。

## 系统功能

`海康工业相机 → C++ 取流 → letterbox 预处理 → TensorRT FP16 推理 → 坐标反算 → 原图画框`

- 从 USB3 工业相机实时取图
- 在端侧完成目标检测，检测框准确映射回原图坐标
- 全流程运行在 C++ 里，不依赖 Python 运行时

## 我负责的工作

- **端侧环境**：刷写 JetPack 6.2.2，配置 CUDA 和 Docker GPU 运行时，从零搭好开发和部署环境。
- **取流模块**：用海康 MVS SDK 写 C++ 取流，帧数据直接转成 OpenCV `Mat`。工业相机不能用 `cv2.VideoCapture`，只能走厂商 SDK。
- **模型部署**：YOLOv8-face 导出 ONNX，在目标板上用 `trtexec` 生成 FP16 引擎。引擎和设备绑定，必须在目标板上生成。
- **预处理与后处理**：实现 letterbox，等比缩放后补灰边；推理后先减 padding、再除缩放比，把框还原到原图，最后夹到图像边界内。
- **性能剖析**：拆分各阶段耗时，确认瓶颈在哪一段。

## 难点与解决

**检测框整体偏移。** 现象是框乱飞或整体偏一截。我把问题拆成两段分别验证，最后找到两个原因：一是减 padding 和除 scale 的顺序写反；二是输出张量按通道排布，按候选逐行去读就会错位。两个错误现象几乎一样，必须分开排查。

**容器里 CUDA NMS 缺失。** 镜像里的 torchvision 被另一个包覆盖成不带 CUDA 算子的版本，NMS 直接报错。锁定和 JetPack 匹配的版本后恢复。

## 结果

- 整条链路在 C++ 中实时运行：取流、预处理、推理、坐标反算、画框。
- TensorRT FP16 纯引擎推理 7.9 ms（YOLOv8-face，trtexec 口径，不含取流和前后处理）。

## 复盘

- 耗时剖析显示瓶颈在 CPU 预处理（三重循环），不在引擎。下一步把预处理搬到 GPU，并把取图、推理、显示拆成流水线。
- 修框偏移时没有留下"偏了多少像素"的定量记录，排查表是按代码结构整理的。
- 软 / 硬触发和外部传感器联动还没做。

## 技术记录

- 环境：JetPack 6.2.2，CUDA 与 Docker GPU 运行时；FP16 引擎用 `trtexec` 在目标板上生成。
- 尺寸：模型输入 640×640，相机原图 1440×1080。
- 输出张量：`[1, 5, 8400]`，按通道排布，第 i 个候选的置信度在 `output[4 * N + i]`。
- 容器：torchvision 要锁定和 JetPack 匹配的版本，否则没有 CUDA NMS 算子。
