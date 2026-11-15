---
title: 简易瞄准装置
subtitle: 2025 全国大学生电子设计竞赛 E 题 · K230 端侧视觉、主控联调与现场调参
titleEn: "Embedded Vision for the 2025 Electronics Design Contest"
summaryEn: "On-device vision with K230 CanMV, a touch interface for field tuning, and UART integration with the system controller. Sichuan provincial second prize."
summary: "2025 电赛 E 题：在 K230 上识别矩形靶，把靶心坐标通过串口实时发给二维云台的主控。"
problem: "光照变化和透视畸变下要稳定找到靶心并驱动云台；视觉、通信、调参都挤在一块 K230 上，现场还要能快速改参数。"
contributions:
  - "用 cv_lite 实现 Canny + 多边形逼近的矩形检测，摄像头 90 fps 采集"
  - "用两条对角线的交点求靶心，避免透视畸变下质心偏移"
  - "设计 0x55 + \"x,y,flag\" + 0x66 串口帧，UART2 115200 发给主控"
  - "在 800×480 触摸屏上做 10 个调参按钮，参数写入 /data/positions.json，掉电不丢"
outcome:
  - "获 2025 全国大学生电子设计竞赛四川省二等奖"
  - "串口帧的经验用到了下一年钢球项目的逐字节状态机"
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
