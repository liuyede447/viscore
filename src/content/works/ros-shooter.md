---
title: ROS 无人车射击
titleEn: ROS Rover Target Shooting
summary: "目标射击赛项：ROS 麦轮小车自主走完航点，依次打静止靶环、旋转号码靶和移动号码靶。"
summaryEn: "Target Shooting event: a ROS mecanum rover drives its waypoints on its own and shoots a static ring target, a rotating numbered target and a moving numbered target in turn."
challenge: "三种靶的瞄准方法完全不同，旋转靶直接追着打总会慢一步。"
challengeEn: "The three targets need completely different aiming methods, and chasing the rotating target directly is always one step late."
contributions:
  - "自写航点执行节点和 IMU 闭环转向，10 步航点写在配置里"
  - "用 AR 码识靶、丢码时用相邻码补全，用椭圆拟合找靶环中心"
  - "旋转靶拟合圆周轨迹和角速度，移动靶按飞行时间算提前量"
contributionsEn:
  - "Wrote my own waypoint executor and IMU closed-loop turning; the 10 waypoint steps live in configuration"
  - "Identified targets by AR marker, filling in a lost marker from its neighbours, and found the ring centre by ellipse fitting"
  - "Fitted the circular path and angular velocity of the rotating target; computed the lead for the moving target from flight time"
outcome:
  - "目标射击赛项获 2025 年中国机器人及人工智能大赛全国总决赛优秀奖、四川赛区二等奖"
outcomeEn:
  - "Target Shooting event, 2025 China Robot and Artificial Intelligence Competition: Merit Award, National Finals, and Second Prize, Sichuan Division"
period: "2025 届获奖，2026.09 迭代"
periodEn: "Awarded in the 2025 season; iterated Sep 2026"
status: completed
category: robotics-embedded
tier: featured
domains: [robotics, vision, embedded]
role: 视觉、导航与击发程序独立开发
roleEn: Vision, navigation and firing code developed independently
team: 两人团队参赛
teamEn: Two-person team entry
award: 全国总决赛优秀奖 · 四川赛区二等奖（2025）
awardEn: Merit Award, National Finals · Second Prize, Sichuan Division (2025)
stack: [ROS1, Ubuntu, C++, Python, ar_track_alvar, OpenCV, IMU, 激光雷达, 串口]
stackEn: [ROS1, Ubuntu, C++, Python, ar_track_alvar, OpenCV, IMU, Lidar, Serial]
order: 5
verified: true
links: []
---

## 项目背景

中国机器人及人工智能大赛"目标射击"赛项。车从起点出发，自主到达三个射击点：P1 打静止靶环，P2 打沿圆周转动的号码靶（约 52 秒一圈），P3 打沿导轨移动的号码靶。旋转靶和移动靶的号码要在路上通过图像识别得到。每个点位都有时间上限（P1 15 s、P2 70 s、P3 55 s），超时就放弃该点继续往下走。

## 系统功能

`IMU 就绪 → 起步横移与转向 → 识别旋转靶号 / 移动靶号 → 10 步航点导航 → P1 靶环 → P2 旋转靶 → P3 移动靶 → 串口击发`

- 自写航点执行器，按配置文件走完 10 步航点
- AR 码识别 1–8 号靶，丢码时用相邻码补全
- 靶环检测：颜色阈值 + 边缘 + 椭圆拟合
- 旋转靶：拟合圆周轨迹、估计角速度，算提前量后击发
- 移动靶：按距离估算弹丸飞行时间，算提前量后击发
- 每个点位有超时保护，图像结果无效时停车重试

## 我负责的工作

- **导航**：没有用 move_base，自己写航点执行节点，订阅激光和校准后的 IMU，下发速度指令；10 步航点写在 YAML 里，换场地只改配置。
- **转向控制**：用 IMU 闭环转向，分段增益和速度限幅，角度误差 1.5° 以内认为到位；加了转向超时和防卡滞加力，避免车卡在原地。
- **识靶**：用 `ar_track_alvar` 识别 9 cm AR 码，只保留 1–8 号；某个码被挡住或识别不到时，用相邻码的位置补全。
- **靶环检测**：用 HSV 阈值、Canny 边缘、轮廓提取和椭圆拟合找靶环中心，再用相机内参和畸变参数投影。
- **旋转靶预判**：收集一段时间内的码位置，用 Kasa 代数法求圆心和半径初值，再用 Gauss-Newton 迭代精修；对角度序列做相位展开和线性回归估计角速度，结合弹速算出提前量。
- **移动靶预判**：按目标距离估算飞行时间（距离 / 弹速 + 固定延迟），把提前量加到瞄准位置上。
- **击发**：Python 节点通过串口给单片机发开火帧，随后发复位帧。
- **启动与调试**：启动脚本先检查源码和编译产物是否一致、关键安全流程是否在，不通过就不启动；主节点带键盘调试模式，能单独测转向、识别和击发。

## 难点与解决

**旋转靶追着打总是慢一步。** 按当前位置瞄准，等车转过去靶已经走了。改成先拟合轨迹、估计角速度，再预测靶经过击发位置的时间，提前瞄好等它过来。

**识别不稳会拖垮整局。** 码被挡住、识别结果无效时，如果继续往下走，后面的点位会全部错位。做法是三层兜底：丢码用相邻码补全；图像结果无效就停车重试；每个点位设超时，导航超时会计数并在结束时汇总，方便赛后定位问题。

## 结果

- 目标射击赛项获 2025 年中国机器人及人工智能大赛全国总决赛优秀奖、四川赛区二等奖（两人团队）。
- 本页按 2026 年 9 月迭代后的代码描述。

## 复盘

- 车上没有命中传感器，程序只能确认开火命令已发出，代码里也没有保存实车命中率和单局用时的记录。下一步应该把每局的击发时刻、目标号和结果写成日志。

## 技术记录

- 航点：10 步，3 个射击点位；点位时间上限 P1 15 s、P2 70 s、P3 55 s。
- 转向到位判据：角度误差 1.5° 以内。
- AR 码：边长 9 cm，保留 1–8 号。
- 击发串口：9600，8N1；8 字节开火帧，0.1 s 后发复位帧。
