---
title: 学生学业风险预警
subtitle: 中国大学生服务外包创新创业大赛 A14 · 学生画像与可解释预警
titleEn: "Student Academic Risk Early Warning"
summaryEn: "A 139-feature student-by-semester panel built from 27 tables, a tuned blend model reaching AUC 0.9307 on a stratified 30% holdout, and SHAP explanations for each alert. West China regional 3rd prize."
summary: "服务外包 A14：用学生多学期数据构建画像，预测学业风险，并为每条预警给出可解释的原因。"
problem: "原始数据分散在 27 张表里；预警不光要准，还要能告诉老师“为什么这个学生有风险”。"
contributions:
  - "参与把 27 张表整理成学生 × 学期纵向面板，构造 139 维特征"
  - "参与模型调优与融合，得到最终的 Blend-TopTuned 模型"
  - "用 SHAP 给每条预警输出主要影响因素"
outcome:
  - "获西部赛区三等奖"
  - "按学生分层的 30% 留出集上 AUC 0.9307、PR-AUC 0.9364"
  - "代码在 GitHub 公开"
period: "2026.03 – 2026.05"
status: completed
domains: [ai, modeling]
role: 团队成员
team: 团队参赛
stack: [Python, Pandas, 机器学习, SHAP, Flask]
featured: false
order: 10
verified: true
award: 西部赛区三等奖
metrics:
  - value: "0.9307"
    label: AUC
    context: 最终模型 Blend-TopTuned，按学生分层切出的 30% 留出集；PR-AUC 0.9364
  - value: 139 维
    label: 特征
    context: 学生 × 学期纵向面板，27 张表、约 2,500 名学生
links: []
---

## 问题

赛题给了 27 张表、约 2,500 名学生的行为与学业数据，要求提前识别学业风险，并解释原因。

## 方案

- 从多表关联中构建学生画像特征。
- **训练时剔除结果型特征。** 有些字段本身就是"已经出问题"的结果（比如后续成绩），放进模型会造成信息泄漏，指标好看但没有预警价值。
- 最终模型 Blend-TopTuned：两个调参后的 XGBoost 在概率层按 0.6 / 0.4 加权融合，不再训练元模型。标签是"目标学期是否有挂科"，按学生分层 7:3 切分，避免同一个学生同时出现在训练集和测试集。
- 用 SHAP 给出每个学生的风险贡献因素。
- Flask 后端提供约 20 个 API，前端做成预警仪表盘。

## 迭代

3 月提交的初版用随机森林、"平均成绩低于 60"作标签、80/20 随机切分。最终交付换成了上面的纵向面板和融合模型，两版的数字不能混用，这里只写最终版。

## 说明

赛题数据不公开，这里只描述方法，不展示样例。最终风险分布为低 2,372 人、中 76 人、高 52 人。
