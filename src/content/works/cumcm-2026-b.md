---
title: 无线电干扰源定位与清除
titleEn: Locating and Clearing Radio Interference Sources
summary: "2026 数模 B 题：测向有误差、干扰源数量未知时，让机器狗尽快定位并清除全部干扰源。"
summaryEn: "2026 CUMCM Problem B: with noisy bearings and an unknown number of sources, get a robot dog to locate and clear every interference source as fast as possible."
challenge: '只估一个"最可能的点"不可靠，必须先证明定位精度够了才能去清除。'
challengeEn: "Estimating a single most-likely point is unreliable; the localisation accuracy has to be proven sufficient before going to clear a source."
contributions:
  - '参与集合定位模型：保留所有和观测相符的位置，范围够小才判定"已定位"'
  - "参与清除路线方案的设计与对照实验"
  - "参与编写支撑代码和测试，在官方模拟器上演练"
contributionsEn:
  - "Contributed to the set-based localisation model: keep every position consistent with the observations and declare a source located only when that set is small enough"
  - "Contributed to the design of the clearing route and its comparison experiments"
  - "Contributed to the supporting code and tests, rehearsed on the official simulator"
outcome:
  - "四川省三等奖"
  - "官方正式测试 6 局全部清除"
outcomeEn:
  - "Third Prize, Sichuan Province"
  - "All sources cleared in all 6 official test rounds"
period: "2026.08 – 2026.09"
periodEn: "Aug – Sep 2026"
status: completed
category: modeling-research
tier: more
domains: [modeling]
role: 定位模型、求解与验证代码
roleEn: Localisation model, solver and verification code
team: 团队参赛
teamEn: Team entry
award: 四川省三等奖
awardEn: Third Prize, Sichuan Province
stack: [Python, 集合估计, 分支定界, 蒙特卡洛, bootstrap, pytest, LaTeX]
stackEn: [Python, Set estimation, Branch and bound, Monte Carlo, bootstrap, pytest, LaTeX]
order: 8
verified: true
metrics:
  - value: 6 / 6
    label: 正式测试全部清除
    labelEn: Official rounds fully cleared
    context: 官方正式测试 6 局
    contextEn: 6 official test rounds
  - value: 290.98 s
    label: Q3 每源平均用时
    labelEn: Q3 mean time per source
    context: 官方正式测试平均；Q4 为 470.53 s/源
    contextEn: Mean over the official tests; Q4 is 470.53 s per source
  - value: ≤ 0.02 m
    label: Q2 最优性差距
    labelEn: Q2 optimality gap
    context: 24 / 24 组配置的数值认证结果
    contextEn: Numerical certification on 24 of 24 configurations
links: []
---

## 项目背景

机器狗要在测向误差 ±1°、干扰源数量未知的条件下，尽快定位并清除全部干扰源。测向有误差、源数量未知、有时收不到定向信号。只估一个"最可能的点"不可靠，必须先证明定位精度足够，才能去清除。

## 系统功能

- 根据测向结果维护所有可能的位置集合
- 用集合大小判断"是否已经定位"
- 规划测量站点和清除路线，证据不够时补测

## 我负责的工作

- **集合定位**：参与建立集合定位模型，把每条测向楔形转成半平面交，用可行域直径作为"已定位"的判据。
- **最优性认证**：参与 Q2 分支定界 minimax 模型，对 24 组配置做数值最优性认证。
- **路线对照**：参与 Q3 八站覆盖加途中补测方案，在 168 个配对场景上做 bootstrap 对照。
- **代码与测试**：参与编写两百多个支撑脚本和 pytest 测试，在官方模拟器上演练。

## 难点与解决

**什么时候可以去清除。** 不估单点，而是用可行域的直径作为证书：直径够小才判定已定位，否则继续测量。决策始终受这个证书约束。

## 结果

- 获四川省三等奖。
- 官方正式测试 6 局全部清除：Q3 平均 290.98 s/源，Q4 平均 470.53 s/源。
- Q2 最优性差距 ≤ 0.02 m（24 / 24）；途中补测让每源平均少用 16.36 s（5.46%，bootstrap 95% 区间 12.70–20.25 s）。

## 复盘

- 比赛前搭了一套建模工作流（赛题处理协议、分工契约、终审清单）。比赛中支撑代码写到两百多个脚本，正文放不下，最后全部放进支撑材料。
