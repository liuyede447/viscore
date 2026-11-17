---
title: 简易瞄准装置
titleEn: Simple Aiming Device
summary: "2025 电赛 E 题，在 K230 上识别矩形靶，实时把靶心坐标发给云台主控。"
summaryEn: "2025 electronics design contest, Problem E: detect a rectangular target on a K230 and send the centre coordinates to the gimbal controller in real time."
challenge: "光照和透视一直在变，视觉、通信和调参又都挤在一块 K230 上。"
challengeEn: "Lighting and perspective keep changing, while vision, communication and tuning all share a single K230."
contributions:
  - "负责 K230 视觉程序：识别矩形靶，用对角线交点求靶心，透视下也不偏"
  - "设计串口通信协议，与主控完成联调"
  - "把识别阈值做成触摸屏可调、断电保存，现场能随光照调整"
contributionsEn:
  - "Owned the K230 vision program: detect the rectangular target and take the diagonal intersection as its centre, which stays accurate under perspective"
  - "Designed the serial protocol and completed integration with the main controller"
  - "Made detection thresholds adjustable on the touchscreen and persistent across power cycles, so they can follow the lighting on site"
outcome:
  - "2025 年全国大学生电子设计竞赛（四川赛区）二等奖"
outcomeEn:
  - "Second Prize, Sichuan Division, 2025 National Undergraduate Electronics Design Contest"
period: "2025.07 – 2025.08"
periodEn: "Jul – Aug 2025"
status: completed
category: robotics-embedded
tier: featured
domains: [embedded, vision]
role: 视觉算法与核心控制
roleEn: Vision algorithm and core control
team: 团队参赛
teamEn: Team entry
award: 四川赛区二等奖 · 2025
awardEn: Second Prize, Sichuan Division · 2025
stack: [K230 CanMV, MicroPython, cv_lite, ulab, UART, 触摸屏]
stackEn: [K230 CanMV, MicroPython, cv_lite, ulab, UART, Touchscreen]
order: 3
verified: true
links: []
---

## 项目背景

要在光照变化和透视畸变下稳定找到靶心并驱动云台。视觉采集、识别、显示、通信和现场调参都要在一块 K230 上完成，比赛现场还必须能快速改参数。

## 系统功能

`K230 摄像头采集 → 矩形检测 → 靶心计算 → 串口发送 → 云台主控`

- 实时识别矩形靶并计算靶心坐标
- 通过串口把坐标和状态发给主控
- 触摸屏现场调参，参数断电保存

## 我负责的工作

- **矩形检测**：用 cv_lite 的 Canny 边缘检测加多边形逼近找矩形。K230 要同时处理采集、显示和通信，所以识别部分用轻量图像算子。
- **靶心计算**：用两条对角线的交点作为靶心，而不是用轮廓质心。透视畸变下质心会偏，对角线交点仍然准确。
- **串口协议**：设计带帧头帧尾的串口帧，发送坐标和识别标志，与主控完成联调。
- **现场调参**：在触摸屏上做调参按钮，参数写入板上文件，重启后恢复上次设定。光照一变，现场就能调阈值，不用改代码。

## 难点与解决

**问题出在哪一层不好判断。** 采集、显示和通信都在一块板上，识别不稳时，可能是图像质量、识别逻辑或串口接收出了问题。调试时按这三层分开验证，先确认图像，再确认识别结果，最后确认主控收到的数据。

## 结果

- 获 2025 年全国大学生电子设计竞赛（四川赛区）二等奖。
- 现场调参和主控联调是这次积累最多的两项能力。

## 复盘

- 第一版串口接收在半包、粘包时不够稳。第二年的[钢球项目](/works/steel-ball-2026)改成逐字节状态机解析，专门解决了这个问题。

## 技术记录

- 采集：传感器按 90 fps 配置（代码里的设定值，不是实测帧率）。
- 串口：UART2，115200；帧格式 `0x55` + `"x,y,flag"` + `0x66`。
- 调参：800×480 触摸屏，10 个调参按钮；参数保存在板上的 `/data/positions.json`。
