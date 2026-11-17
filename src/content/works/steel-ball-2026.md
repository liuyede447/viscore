---
title: 钢球位置视觉检测
titleEn: Steel-Ball Position Tracking
summary: "2026 电赛 H 题，在 K230 上实时跟踪水管里的钢球，把位置和速度偏差发给主控做闭环。"
summaryEn: "2026 electronics design contest, Problem H: track a steel ball inside a water pipe on a K230 in real time and send position and velocity errors to the controller for closed-loop control."
challenge: "速度没法从单帧得到，检测会抖动和漏检，推理延迟还会让控制滞后。"
challengeEn: "Velocity cannot be read from a single frame, detections jitter and drop out, and inference delay makes the control lag."
contributions:
  - "训练单类 YOLOv8 并部署到 K230，缩小输入尺寸换取帧率"
  - "用卡尔曼滤波跟踪钢球、估计速度，并按推理耗时补偿延迟"
  - "写串口接收状态机和电脑端图传回放工具，现场能回看每一帧"
contributionsEn:
  - "Trained a single-class YOLOv8 and deployed it on the K230, shrinking the input size to gain frame rate"
  - "Tracked the ball and estimated its velocity with a Kalman filter, compensating delay by the measured inference time"
  - "Wrote the serial-receive state machine and a PC tool for video streaming and replay, so every frame can be reviewed on site"
outcome:
  - "2026 年四川省大学生电子设计竞赛（本科组）三等奖"
outcomeEn:
  - "Third Prize, Undergraduate Group, 2026 Sichuan Provincial Undergraduate Electronics Design Contest"
period: "2026.07"
periodEn: "Jul 2026"
status: completed
category: robotics-embedded
tier: featured
domains: [embedded, vision]
role: 视觉方案负责
roleEn: Vision lead
team: 团队参赛
teamEn: Team entry
award: 四川省三等奖 · 2026
awardEn: Third Prize, Sichuan Provincial · 2026
stack: [K230（庐山派）, YOLOv8 kmodel, 卡尔曼滤波, UART, Wi-Fi RTSP, Python tkinter]
stackEn: [K230 (Lushan Pi), YOLOv8 kmodel, Kalman filter, UART, Wi-Fi RTSP, Python tkinter]
order: 4
verified: true
metrics:
  - value: 20 ms
    label: 串口帧周期
    labelEn: Serial frame period
    context: 位置与速度偏差归一化后非阻塞发送
    contextEn: Normalised position and velocity errors, sent non-blocking
links: []
---

## 项目背景

主控需要钢球实时的位置和速度来做闭环控制。难点有三个：速度不能从单帧得到；检测会抖动和漏检；推理延迟会让控制滞后。比赛现场还要能回看每一帧发生了什么。

## 系统功能

`K230 采集 → YOLOv8 检测 → 卡尔曼跟踪 → 延迟补偿 → 串口发送主控`

同时 `K230 → Wi-Fi RTSP → 电脑端回放工具`

- 实时检测钢球并换算成物理位置
- 跟踪钢球、估计速度，识别反向运动
- 补偿推理延迟后输出位置和速度偏差
- 电脑端实时看图传、录像、截图和回放

## 我负责的工作

- **检测模型**：训练单类 YOLOv8，转成 kmodel 部署到 K230。输入从 640×640 降到 320×320，换取帧率。
- **坐标标定**：赛道是 25 cm 水管，刻度 0.1 cm，用标定点把像素坐标换算成厘米。
- **跟踪与测速**：实现一维恒速卡尔曼滤波，状态是位置和速度。检测框按"距离 + 置信度"和轨迹匹配，超出门限的不认；丢失后自动重新捕获，还能识别钢球反向。
- **延迟补偿**：输出前按本帧推理耗时把位置往前推，抵消推理带来的滞后。
- **串口通信**：20 ms 一帧发送归一化后的位置和速度偏差，非阻塞发送；主控回传的数据用逐字节状态机解析，能处理拆包、粘包和乱码。
- **图传上位机**：用 tkinter + OpenCV 写 RTSP 接收程序，支持断线重连、录像、截图和回放，录像异步写盘，不卡实时画面。

## 难点与解决

**符号来回跳。** 格式化输出时，接近 0 的负数会打成负零，主控解析出的符号来回跳。很小的数先归零再格式化。

**漏检时发什么。** 连续漏检两次后停止发送，而不是发"无效帧"，主控自己做超时判断。这是双方事先约定好的接口规则。

## 结果

- 获 2026 年四川省大学生电子设计竞赛（本科组）三等奖。
- 交付板端程序和电脑端图传回放工具一整套。

## 复盘

- 前一年[简易瞄准装置](/works/aim-k230)的串口接收在半包、粘包时不稳，这次专门改成逐字节状态机。

## 技术记录

- 匹配门限：检测框与轨迹相距超过 140 px 不匹配。
- 延迟补偿：按本帧推理耗时前推，上限 100 ms。
- 帧格式：`0x44 0x55` + `"%+.4f,%+.4f,%d,%d"` + `0x66`；数值先夹到 [−1, 1]，20 ms 一帧，`timeout=0` 非阻塞。
- 负零：`%+.4f` 会打出 `-0.0000`，绝对值小于 0.00005 的数先归零再格式化。
