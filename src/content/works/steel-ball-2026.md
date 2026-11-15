---
title: 钢球位置视觉检测
subtitle: 2026 全国大学生电子设计竞赛 H 题 · K230 上的 YOLOv8 + 卡尔曼跟踪 + RTSP 图传
titleEn: "Steel-ball Tracking on K230"
summaryEn: "Single-class YOLOv8 (320×320 kmodel) on a K230 board, a constant-velocity Kalman tracker with gated matching and latency look-ahead, a streaming UART parser, and a desktop RTSP client for replay. Sichuan provincial 3rd prize, 2026 NUEDC."
summary: "2026 电赛 H 题：在 K230 上实时检测并跟踪 25 cm 水管里的钢球，把位置和速度偏差发给主控做闭环。"
problem: "速度不能从单帧得到，检测有抖动和漏检，推理延迟会让控制滞后；比赛现场还要能回看每一帧发生了什么。"
contributions:
  - "训练单类 YOLOv8 并转成 kmodel 部署到 K230，输入从 640 降到 320 换帧率"
  - "实现一维恒速卡尔曼跟踪：按距离 + 置信度匹配，140 px 门限，丢失后重新捕获，能识别反向"
  - "按本帧推理耗时把输出位置往前推（最多 100 ms），补偿延迟"
  - "设计 20 ms 周期的串口帧，接收端写成逐字节状态机，处理拆包、粘包和乱码"
  - "用 tkinter + OpenCV 写 RTSP 上位机，支持断线重连、录像、截图和回放"
outcome:
  - "获 2026 全国大学生电子设计竞赛四川省三等奖"
  - "交付板端程序和电脑端图传回放工具一整套"
period: "2026.07"
status: completed
domains: [embedded, vision]
role: 视觉方案负责
team: 团队参赛
stack: [K230（庐山派）, YOLOv8 kmodel, 卡尔曼滤波, 目标跟踪, UART 状态机, Wi-Fi RTSP, Python tkinter 上位机]
featured: false
order: 4
verified: true
award: 四川省三等奖
metrics:
  - value: 20 ms
    label: 串口帧周期
    context: 位置与速度偏差归一化到 ±1，非阻塞发送
links: []
---

## 问题

需要实时测出钢球的位置和速度，交给主控做闭环。速度不能直接从单帧得到，像素坐标也要换算成物理长度。

## 方案

- 训练单类 YOLOv8 检测钢球，转成 kmodel 部署到 K230（庐山派）。输入从 640×640 降到 320×320，换帧率。
- 赛道是一根 25 cm 的水管，刻度 0.1 cm，像素到厘米用标定点换算。
- 一维恒速卡尔曼滤波，状态是位置和速度。检测框按"距离 + 置信度"的代价和轨迹匹配，超出 140 px 门限的不认；丢失后自动重新捕获，还能识别钢球反向。
- 推理有延迟，输出前按本帧推理耗时把位置往前推，最多推 100 ms。
- 串口帧加了两字节帧头：`0x44 0x55` + `"%+.4f,%+.4f,%d,%d"` + `0x66`，数值先夹到 [−1, 1]，20 ms 一帧，`timeout=0` 非阻塞。
- 板子连 Wi-Fi 推 RTSP 流；电脑端用 tkinter + OpenCV 写了接收程序，带断线重连、录像、截图和回放，录像异步写盘，不卡实时画面。
- 主控回传的数据用逐字节状态机解析，拆包、粘包、乱码字节都能处理。

## 难点

`%+.4f` 会打出 `-0.0000`，主控解析出的符号会来回跳。绝对值小于 0.00005 的数先归零再格式化。

连续漏检两次后停止发送，而不是发"无效帧"，主控要自己做超时判断。这是一个接口约定，双方都必须知道。

## 结果

获四川省三等奖。
