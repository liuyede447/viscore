---
title: 学生学业风险预警
titleEn: Early Warning for Student Academic Risk
summary: "服务外包大赛 A14 题：用学生多学期数据预测学业风险，并解释每条预警的原因。"
summaryEn: "Service outsourcing competition, Problem A14: predict academic risk from multi-semester student data and explain the reason behind each warning."
challenge: '数据分散在 27 张表里，预警不光要准，还得能告诉老师"为什么"。'
challengeEn: "The data is spread over 27 tables, and a warning has to be accurate and also tell the teacher why."
contributions:
  - "参与把 27 张表整理成学生 × 学期数据并构造特征"
  - "参与模型调优与融合"
  - "用 SHAP 为每条预警给出主要影响因素"
contributionsEn:
  - "Contributed to reshaping 27 tables into student × semester data and building the features"
  - "Contributed to model tuning and blending"
  - "Used SHAP to give the main contributing factors for every warning"
outcome:
  - "第十七届服务外包创新创业大赛西部区域赛三等奖（企业命题类）"
  - "留出集 AUC 0.9307"
outcomeEn:
  - "Third Prize, Western Regional Round, 17th Service Outsourcing Innovation and Entrepreneurship Competition (enterprise-problem track)"
  - "AUC 0.9307 on the hold-out set"
period: "2026.03 – 2026.05"
periodEn: "Mar – May 2026"
status: completed
category: ai-apps
tier: more
domains: [ai, modeling]
role: 特征工程、模型融合与可解释分析
roleEn: Feature engineering, model blending and explainability
team: 团队参赛
teamEn: Team entry
award: 西部区域赛三等奖
awardEn: Third Prize, Western Regional Round
stack: [Python, Pandas, XGBoost, SHAP, Flask]
order: 9
verified: true
metrics:
  - value: "0.9307"
    label: AUC
    labelEn: AUC
    context: 按学生分层切出的 30% 留出集
    contextEn: 30% hold-out set, stratified by student
  - value: "0.9364"
    label: PR-AUC
    labelEn: PR-AUC
    context: 同一留出集
    contextEn: Same hold-out set
links: []
---

## 项目背景

赛题给了 27 张表、约 2,500 名学生的行为与学业数据，要求提前识别学业风险，还要能告诉老师"为什么这个学生有风险"。

## 系统功能

- 多表数据整理成学生 × 学期画像
- 预测目标学期是否会挂科
- 每条预警给出主要影响因素
- 预警仪表盘

## 我负责的工作

- **特征工程**：参与把 27 张表整理成学生 × 学期纵向面板，构造 139 维特征。
- **模型**：参与调优与融合，最终模型是两个调参后的 XGBoost 在概率层加权融合。
- **可解释性**：用 SHAP 给每条预警输出主要影响因素。

## 难点与解决

**信息泄漏。** 有些字段本身就是"已经出问题"的结果，比如后续成绩。放进模型指标会很好看，但没有预警价值，所以训练时剔除。切分时按学生分层，避免同一个学生同时出现在训练集和测试集。

## 结果

- 获第十七届服务外包创新创业大赛西部区域赛三等奖（企业命题类）。
- 按学生分层的 30% 留出集上 AUC 0.9307、PR-AUC 0.9364。

## 复盘

- 初版用随机森林、"平均分低于 60"作标签、随机切分，最终交付换成纵向面板和融合模型。两版数字口径不同，不能混用。
