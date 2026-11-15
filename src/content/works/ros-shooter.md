---
title: ROS 无人车赛项 · 导航与视觉联调
subtitle: 2026 中国机器人及人工智能大赛无人车射击赛项 · Linux 上的 ROS1 赛场集成
titleEn: "ROS Rover Competition: Navigation & Vision Integration"
summaryEn: "A 2026 competition rover project focused on ROS1 integration: Linux bring-up, mobile-base navigation, sensor checks, and camera diagnostics. Competition awards are reported separately across events."
period: "2026"
status: completed
domains: [robotics, vision, embedded]
role: 视觉与整车联调
team: 团队参赛
stack: [ROS1, Ubuntu, C++, Python, Bash, RPLIDAR, IMU, RViz, move_base, OpenCV]
featured: true
order: 2
verified: true
links: []
---

## 负责什么

参与中国机器人及人工智能大赛无人车射击赛项，负责视觉与整车联调。整车需要先稳定完成场地定位、点位导航和相机检测，再进入赛项流程。

## 怎么联调

用 ROS launch 管理底盘、定位、导航和视觉节点。场上出现异常时，先在 RViz 看地图与车体位姿，再分开检查摄像头画面、节点状态和硬件数据。这样能将导航误差、识别异常和设备掉线分开处理。

设备上用 Bash 管理启动、停机和进程检查，开发阶段保留逐轮版本和日志，方便回到能复现问题的版本。

## 竞赛记录

中国机器人及人工智能大赛：全国总决赛优秀奖 ×2、省级二等奖 ×2，按赛事汇总。该案例记录的是 2026 年无人车射击赛项；赛事奖项见[经历与荣誉](/about)。
