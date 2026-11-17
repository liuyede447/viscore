---
title: 双车协同视觉巡航
titleEn: Dual-Rover Cooperative Vision Cruise
summary: "自主巡航赛项：3 分钟内识别四面墙上的题板并播报，按线索停靠四个任务点后回终点，从单车迭代到双车协同。"
summaryEn: "Autonomous Cruise event: within 3 minutes, read and announce the boards on four walls, dock at four task points in clue order and return to the finish; iterated from one rover to two cooperating rovers."
challenge: "3 分钟限时、随机挡板、任务框几乎没有余量，模型还可能算错。"
challengeEn: "A 3-minute limit, randomly placed barriers, task boxes with almost no margin, and a model that can get the arithmetic wrong."
contributions:
  - "写独立安全节点，作为底盘速度指令的唯一出口：超时停车、急停锁存"
  - "识题用视觉大模型读算式，本地按有理数复核，对不上就不播报"
  - "实现 Hector SLAM 建图、全向导航和双车 TCP 任务交接"
contributionsEn:
  - "Wrote a standalone safety node as the only outlet for chassis velocity commands: stop on timeout, latched emergency stop"
  - "Read the expressions with a vision LLM and re-check them locally in rational arithmetic; no announcement on a mismatch"
  - "Implemented Hector SLAM mapping, omnidirectional navigation and task handover between the two rovers over TCP"
outcome:
  - "主车单次实车自测跑完全流程，171.4 s / 限时 180 s（2026-11-15，非官方成绩）"
  - "同赛项 2025 届获全国总决赛优秀奖、四川赛区二等奖"
outcomeEn:
  - "The lead rover finished the full course in a single practice run on the real vehicle: 171.4 s against a 180 s limit (2026-11-15, unofficial)"
  - "Same event, 2025 season: Merit Award, National Finals, and Second Prize, Sichuan Division"
period: "2026.09 – 至今"
periodEn: "Sep 2026 – present"
status: in-progress
category: robotics-embedded
tier: featured
domains: [robotics, vision]
role: 独立开发（导航、安全、识题、语音、双车通信）
roleEn: Developed independently (navigation, safety, board reading, voice, inter-rover link)
team: 团队参赛
teamEn: Team entry
award: 同赛项 2025 届：全国总决赛优秀奖、四川赛区二等奖
awardEn: "Same event, 2025 season: Merit Award (National Finals), Second Prize (Sichuan Division)"
stack: [ROS1 Melodic, Ubuntu, Hector SLAM, move_base（全向 DWA）, robot_pose_ekf, 视觉大模型, Vosk, Python, Bash, TCP]
stackEn: [ROS1 Melodic, Ubuntu, Hector SLAM, move_base (omnidirectional DWA), robot_pose_ekf, Vision LLM, Vosk, Python, Bash, TCP]
order: 2
verified: true
metrics:
  - value: 171.4 s
    label: 主车单次实车自测
    labelEn: Lead rover, single practice run
    context: 2026-11-15 跑完全流程，限时 180 s，非官方成绩
    contextEn: Full course on 2026-11-15 against a 180 s limit; unofficial
links: []
---

## 项目背景

比赛时间 3 分钟。车要依次识别 4 面墙并语音播报，再按线索顺序停靠 4 个任务点，最后回终点。评分表 11 项、每项 10 分；播报时车必须静止，内容必须正确。场地有随机挡板，任务框几乎没有余量，光线也不稳定。规则允许两台车，项目从单车迭代成双车协同。

## 系统功能

`激光雷达 → 过滤 → Hector SLAM 建图 → move_base 规划 → 任务状态机 → 安全节点 → 底盘`

识题和语音挂在任务状态机上，双车通过 TCP 交换状态。

- **建图定位**：Hector SLAM 实时建图（1 cm 分辨率），IMU 经 Madgwick 滤波后和轮式里程计一起进 `robot_pose_ekf`
- **全向导航**：`move_base` + DWA，全局 / 局部代价地图分开调参
- **识题**：视觉大模型读出墙上算式，本地确定性计算复核后再播报
- **语音**：Vosk 中文口令唤醒，播报前检查车是否静止
- **安全**：所有速度指令只能经安全节点下发，超时停车、急停锁存、检查车身扫掠范围
- **双车协同**：两车经 Wi-Fi TCP 交接任务，主车对副车的结果重新验算

## 我负责的工作

- **安全节点**：写独立的 `safety` 节点，作为 `/cmd_vel` 的唯一发布者。非导航模式下指令 0.25 s 不更新就停车，导航模式放宽到 0.6 s；急停是锁存的，不能自动解除；下发前检查车身扫掠范围是否越界。上层任何模块出错，底盘都先停下来。
- **建图与导航**：配置 Hector SLAM（1 cm 地图分辨率）和 `robot_pose_ekf` 融合定位；`move_base` 用 DWA 做全向规划，控制频率 10 Hz，全局 / 局部代价地图分别设分辨率和膨胀半径。
- **随机挡板与任务框**：针对随机挡板写矩形路线生成，靠实时建图绕行；任务框几乎没有余量，设计"部分入框"的停靠策略。
- **识题复核**：调用视觉大模型读墙上的算式，再交给本地求值器复核：用 AST 白名单解析、`Fraction` 按有理数计算，不执行模型生成的任何代码，结果对不上就不播报。
- **防过期数据**：任务层检查里程计是否过期，数据不新鲜就不让导航继续用。
- **语音**：Vosk（16 kHz）中文口令唤醒，置信度低于 0.80 不响应；播报前先确认车已静止，符合"播报须静止"的规则。
- **双车通信**：两车通过 Wi-Fi TCP 交换角色和任务状态，主车对副车传来的识题结果重新验算。
- **运维脚本**：用 Bash（`set -euo pipefail`）封装准备、比赛、练习、检查、停止等子命令；`v4l2-ctl` 锁定相机曝光；相机按 by-id 固定设备名；每次任务事件写成 JSON 日志，赛后逐段复盘。

## 难点与解决

**大模型会算错。** 模型可能把算式读对、结果算错。只取它读出的算式，用本地确定性计算复核，不一致就拒绝播报，用规则挡住模型的算术幻觉。

**一个模块出错不能让车乱跑。** 导航、识题、语音都在上层，任何一个卡住都可能让底盘继续执行旧指令。把安全节点放在最底层做唯一出口，按模式设超时，急停锁存，保证"出错先停车"。

**复盘靠数据，不靠印象。** 每局把任务事件写成 JSON，按停靠单元和时间段定位问题，例如某次停靠在哪几秒偏了多少角度，再针对性修改。

## 结果

- 主车单次实车自测跑完全流程，用时 171.4 s / 限时 180 s（2026-11-15，非官方成绩）。
- 正在推进双车联动和最新修复的实车回归。

## 复盘

- 完整跑通的记录还只有一次，需要多轮实测统计成功率和用时分布。
- 双车交接和协同停靠还要更多实车验证。
