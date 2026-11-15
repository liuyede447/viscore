---
title: 双车协同视觉巡航
subtitle: ROS1 无人车：SLAM 导航、题板识别、独立安全节点
titleEn: "Dual-rover Visual Cruise (ROS1)"
summaryEn: "A ROS1 Melodic rover system for navigation, board reading, and task stops under a 180 s limit. A separate node gates chassis commands, and a local evaluator verifies model-generated formulas. The main rover finished one full practice run in 171.4 s."
summary: "两台 ROS1 无人车在 180 s 内完成建图导航、识别墙上算式、停靠任务点并语音播报答案。"
problem: "时间紧、场地光线复杂，底盘失控或识别出错都会扣分；大模型读题可能算错，陈旧的传感器数据可能让导航误判。"
contributions:
  - "参与搭建 Hector SLAM + move_base 全向 DWA 导航，IMU 经 Madgwick 滤波后与里程计融合"
  - "参与开发独立安全节点：独占底盘 /cmd_vel，指令、激光、轮速、TF 任一超过 0.25 s 未更新即停车"
  - "识题链路先走本地模板匹配，再调多模态模型，结果交给本地 AST 按有理数复核，不执行模型生成的代码"
  - "底盘驱动改为串口读取失败就退出、由 launch 拉起，不再发布陈旧里程计"
  - "在 Ubuntu 上用 Bash 封装启动、练习、急停等子命令，用 v4l2-ctl 锁定相机曝光"
outcome:
  - "2026-11-15 主车完整跑通一次全流程，171.4 s（限时 180 s，自测，非官方成绩）"
  - "主车工程有 90 个测试文件、981 个测试函数（清点数量，未重跑）"
  - "项目仍在迭代，部分修复还没上车验证"
period: "2026.09 – 至今"
status: in-progress
domains: [robotics, vision]
role: 团队成员（导航、安全与视觉相关开发）
team: 团队参赛
stack: [ROS1 Melodic, Ubuntu, Hector SLAM, move_base 全向 DWA, robot_pose_ekf, 模板匹配, 视觉大模型, Vosk 语音唤醒, Bash, TCP]
featured: true
order: 0
verified: true
metrics:
  - value: 171.4 s
    label: 主车完整跑通一次
    context: 2026-11-15 实车测试，限时 180 s，非官方成绩
links: []
---

## 问题

巡航任务限时 180 秒，要求读题、按顺序停靠并播报结果。项目从单车演进到双车分工：主车完成巡航任务，副车承担辅助任务。场地变化、传感器掉线和模型误读都会影响整轮表现。

## 设计

**安全放在最底层。** 所有上层速度指令都要经过一个独立的安全节点，按控制指令、通信心跳、传感器状态分级超时停车；急停是锁存的，不能自动解除。

**驱动层不信任旧数据。** 底盘驱动在串口读取失败时，原来会用当前时间戳继续发布陈旧的里程计。改成一段时间内没有有效数据就退出，由 launch 自动拉起。

**识题先快后准。** 先走本地模板匹配，没命中再调用视觉大模型。大模型给出的算式不直接播报，而是交给本地的表达式求值器复核，结果不一致就拒绝播报，用确定性计算挡住模型的算术幻觉。

**双车通过 TCP 互通位姿和任务状态**，主车负责任务点，副车辅助停靠。

## 单车阶段（10 月 22 日之前）

改成双车之前，单车版 `liuwang_race` 包已经把主干搭起来了，后来的双车沿用了这些设计：

- **建图与定位**：Hector SLAM，1 cm 分辨率；IMU 经 Madgwick 滤波后，和轮式里程计一起进 `robot_pose_ekf`。
- **导航**：`move_base` + 全向 DWA，局部代价地图 10 Hz、2 cm 栅格，另加一层实时挡板。
- **安全层**：`safety` 节点独占底盘的 `/cmd_vel`，上游指令、激光、轮速、TF 任何一项超过 0.25 s 没更新就停车，还会检查车身包络是否越界。
- **语音**：Vosk 中文口令唤醒，每个词置信度要到 0.80；15 段播报音频预先生成，播报时车必须静止。
- **识题**：调用云端多模态模型读墙上的算式，再在本地用 AST 解析、按有理数复核，不执行模型生成的任何代码。
- **Linux 运维**：`run_liuwang.sh` 用 `set -euo pipefail`，封装 prepare / race / practice / rviz / check / stop 等子命令，stop 直接调急停服务；相机曝光用 `v4l2-ctl` 手动锁定；设备用 `/dev/rplidar`、`/dev/v4l/by-id/` 固定路径；场边通过 NoMachine 远程看 RViz；每次任务事件写成 JSON 日志，赛后复盘。

## 测试

安全节点和识题逻辑都有自动化测试。2026 年 11 月 15 日清点主车工程的测试目录：90 个测试文件、981 个测试函数（只统计了数量，这次没有重新运行）。

## 当前进度

2026 年 11 月 15 日，主车完整跑通一次全流程，用时 171.4 s（限时 180 s）。项目仍在迭代，部分修复还没有上车验证。
