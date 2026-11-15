---
title: 学生学业风险预警
subtitle: 中国大学生服务外包创新创业大赛 A14 · 学生画像与可解释预警
period: "2026.03 – 2026.05"
status: completed
track: software
role: 团队成员
team: 团队参赛
stack: [Python, Pandas, 机器学习, SHAP, Flask]
featured: false
order: 10
verified: true
metrics:
  - value: 27 张表
    label: 数据规模
    context: 赛题提供，约 2,500 名学生
links: []
---

## 问题

赛题给了 27 张表、约 2,500 名学生的行为与学业数据，要求提前识别学业风险，并解释原因。

## 方案

- 从多表关联中构建学生画像特征。
- **训练时剔除结果型特征。** 有些字段本身就是"已经出问题"的结果（比如后续成绩），放进模型会造成信息泄漏，指标好看但没有预警价值。
- 用 SHAP 给出每个学生的风险贡献因素。
- Flask 后端提供约 20 个 API，前端做成预警仪表盘。

## 说明

赛题数据不公开，这里只描述方法，不展示样例。
