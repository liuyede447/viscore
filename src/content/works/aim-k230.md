---
title: 简易瞄准装置
subtitle: 2025 全国大学生电子设计竞赛 E 题 · K230 端侧视觉、主控联调与现场调参
titleEn: "Embedded Vision for the 2025 Electronics Design Contest"
summaryEn: "On-device vision with K230 CanMV, a touch interface for field tuning, and UART integration with the system controller. Sichuan provincial second prize."
period: "2025.07 – 2025.08"
status: completed
domains: [embedded, vision]
role: 视觉算法与核心控制
team: 团队参赛
stack: [K230 CanMV, MicroPython, cv_lite, ulab, 图像几何, UART, 触摸屏调参]
featured: true
order: 3
verified: true
award: 四川省二等奖
links: []
---

## 我做了什么

负责 K230 上的视觉程序与主控联调。用板载相机和轻量图像算子提取图形，再通过 UART 将识别结果交给主控。为了在不同光照下快速恢复识别，把阈值做成触摸屏可调，并让设备在重启后恢复上次设定。

## 工程取舍

端侧同时处理采集、显示和通信。调试时分开判断问题出在图像质量、识别逻辑还是串口接收。第一版在串口半包和粘包时不够稳，次年的[钢球项目](/works/steel-ball-2026)改用流式状态机处理接收。

## 结果

2025 年全国大学生电子设计竞赛四川省二等奖。现场调参和主控联调是这次电赛积累最多的两项能力。
