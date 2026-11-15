---
title: 无线电干扰源定位与清除
subtitle: 2026 全国大学生数学建模竞赛 B 题 · 集合定位 + 证书约束决策
titleEn: "Locating and Clearing Radio Jammers (CUMCM 2026 B)"
summaryEn: "Set-membership localisation under ±1° bearing error, a branch-and-bound minimax model, and certificate-based clearing strategies tested in the official simulator. Sichuan provincial 3rd prize."
summary: "2026 数模 B 题：机器狗在测向误差 ±1°、干扰源数量未知的条件下，尽快定位并清除全部干扰源。"
problem: "测向有误差、源数量未知、有时收不到定向信号，只估一个“最可能的点”不可靠，必须先证明定位精度足够才能去清除。"
contributions:
  - "参与建立集合定位模型：把每条测向楔形转成半平面交，用可行域直径作为“已定位”的证书"
  - "参与 Q2 的分支定界 minimax 模型，对 24 组配置做最优性数值认证"
  - "参与 Q3 八站覆盖 + 途中补测方案，在 168 个配对场景上做 bootstrap 对照"
  - "参与编写两百多个支撑脚本和 pytest 测试，在官方模拟器上演练"
outcome:
  - "获四川省三等奖"
  - "官方正式测试 6 局全部清除：Q3 平均 290.98 s/源，Q4 平均 470.53 s/源"
  - "Q2 最优性差距 ≤ 0.02 m（24 / 24）；途中补测让每源平均少用 16.36 s（5.46%）"
period: "2026.08 – 2026.09"
status: completed
domains: [modeling]
role: 团队成员
team: 团队参赛
stack: [Python, 集合估计, 分支定界, 蒙特卡洛, bootstrap, pytest, LaTeX]
featured: true
order: 5
verified: true
award: 四川省三等奖
metrics:
  - value: 6 / 6
    label: 正式测试全清除
    context: Q3 三局清除 39 个源、Q4 三局清除 42 个源
  - value: 290.98 s
    label: Q3 每源用时
    context: 八站全向覆盖方案，官方正式测试平均
  - value: ≤ 0.02 m
    label: Q2 最优性差距
    context: 24 / 24 组配置的数值认证结果
links: []
---

## 问题

机器狗要在测向误差有界、源数量未知、有时收不到定向信号的条件下，尽快找到并清除所有干扰源。

## 方案

不去估计一个"最可能"的点，而是维护所有和观测相容的位置集合，用集合的大小来证明"已经定位到足够精度"。决策受这个证书约束：证据不够时继续测量，够了才去清除。

- Q1 把每条测向楔形转成半平面交，可行域的直径用顶点对求。
- Q3 用八站全向覆盖，途中补测。168 个配对场景里，补测把每源平均用时从 299.73 s 降到 283.37 s，少 16.36 s（5.46%），bootstrap 95% 区间 12.70–20.25 s。
- Q4 用三环二十四站方向覆盖，加选择性测量。
- Q2 对 24 组配置做了数值最优性认证，差距都在 0.02 m 以内。

## 结果

官方正式测试 6 局全部 100% 清除：Q3 平均 290.98 s/源，Q4 平均 470.53 s/源（其中一局触发了条带兜底策略）。最终获四川省三等奖。

## 过程

比赛前搭了一套建模工作流：赛题处理协议、角色分工契约、终审清单、运行台账。比赛中支撑代码写到两百多个脚本，正文放不下，最后全部放进支撑材料。
