---
title: ROS 无人车射击
subtitle: 中国机器人及人工智能大赛 · AR 码识靶、旋转靶圆拟合、串口击发
titleEn: "ROS Target-shooting Rover"
summaryEn: "A ROS1 mecanum rover that drives to firing points with move_base, identifies numbered targets with AR markers, fits the circle of a rotating target with Kasa plus Gauss-Newton, and fires through a serial-controlled MCU."
summary: "ROS1 麦轮小车自主开到射击点，用 AR 码识别 1–8 号靶，对静止、旋转、平移三类靶分别瞄准，经串口触发击发。"
problem: "三种靶的瞄准方法完全不同，旋转靶直接追着打总会滞后；击发动作要和单片机可靠通信。"
contributions:
  - "参与识靶：用 ar_track_alvar 获取号码靶三维位姿，HSV 阈值 + 轮廓提取定位红色激光准星"
  - "参与旋转靶算法：Kasa 代数拟合求初值，Gauss-Newton 精修圆心半径，相位展开 + 线性回归估转速，预判后提前瞄准"
  - "用 RViz、节点状态和硬件数据分层排查，把导航误差、识别异常和设备掉线分开处理"
  - "shoot_control 节点经串口（9600, 8N1）向单片机发 8 字节开火 / 停火帧"
  - "7 个射击点写成 move_base 目标位姿参数，换场地只改 launch 参数"
outcome:
  - "团队获中国机器人及人工智能大赛全国总决赛优秀奖 ×2、省级二等奖 ×2"
  - "不公布单局用时：仓库里的时间只来自离线仿真"
period: "2026"
status: completed
domains: [robotics, vision, embedded]
role: 视觉与整车联调
team: 团队参赛
stack: [ROS1, Ubuntu, C++, Python, move_base, ar_track_alvar, OpenCV HSV, Kasa 圆拟合, Gauss-Newton, PID, 串口协议, RPLIDAR, IMU, RViz, Bash]
featured: true
order: 2
verified: true
links: []
---

## 问题

场上有 1 到 8 号靶，车要自己开到射击点，找到指定号码的靶，瞄准后击发。靶分三种：静止的、绕圆转的、左右平移的，每一种的瞄准方法都不一样。整车还得先稳定完成定位、点位导航和相机检测，才谈得上瞄准。

## 系统

- **底盘与定位**：麦轮底盘，RPLIDAR 和 IMU 由 `abot_bringup` 启动。射击点是 `move_base` 的 7 个目标位姿（`aim1` 到 `aim7`），坐标和航向写在 launch 参数里，换场地只改参数。
- **识靶**：号码靶贴 AR 码，用 `ar_track_alvar` 拿到每个码的三维位姿。准星是红色激光点，`cv_process` 节点用 HSV 阈值加轮廓提取找它。
- **瞄准闭环**：PID 视觉伺服，比例系数 0.5、最大转速 0.2、角度阈值 0.02。
- **击发**：`shoot_control` 节点订阅 `/shoot` 话题，通过串口（9600, 8N1）给单片机发 8 字节命令帧，开火和停火各一种帧。

## 旋转靶

旋转靶上的 AR 码沿圆周运动，直接追着打会一直滞后。做法是先拟合轨迹：

1. 收集一段时间内的码位置，用 Kasa 代数法求圆心和半径的初值；
2. 再用 Gauss-Newton 迭代精修；
3. 对角度序列做相位展开和线性回归，得到转速。

有了圆心、半径和转速，就能算出靶什么时候经过某个位置，提前瞄好等它过来。

## 联调方法

场上出了问题，先在 RViz 看地图和车体位姿，再分开查摄像头画面、节点状态和硬件数据，把导航误差、识别异常和设备掉线拆开处理。设备上用 Bash 管理启动、停机和进程检查。`shoot2024.cpp` 里能看到 v8b、v43、v81 这些版本标记，2026 年 9 月 27 日到 29 日留下了大量带时间戳的备份，随时能退回能复现问题的版本。

## 结果

团队在中国机器人及人工智能大赛获全国总决赛优秀奖 ×2、省级二等奖 ×2（按赛事汇总，见[经历与荣誉](/about)）。这里不写单局用时：仓库里能找到的时间都来自离线仿真，不是实车成绩。
