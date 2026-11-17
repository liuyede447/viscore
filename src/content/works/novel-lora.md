---
title: 小说写作 Agent 与模型微调
titleEn: Novel-Writing Agent and Model Fine-Tuning
summary: '用自己写的小说微调 Qwen3-14B，并设计"计划 → 写作 → 验收"的写作 Agent。'
summaryEn: "Fine-tuning Qwen3-14B on a novel I wrote, and designing a plan → write → review writing agent."
challenge: "小数据微调很容易背原文、串角色。"
challengeEn: "Fine-tuning on a small dataset easily memorises the source text and mixes up characters."
contributions:
  - "准备按章节隔离的训练数据，在 A100 上做 LoRA 微调"
  - '对比"多角色合训"和"只学写作"两种方案，找出失败原因'
  - "设计写作 Agent 的独立验收环节，检查人名、重复内容和角色状态"
contributionsEn:
  - "Prepared training data isolated by chapter and ran LoRA fine-tuning on an A100"
  - "Compared training several roles together against learning writing only, and identified why each failed"
  - "Designed an independent review step for the writing agent that checks names, repeated content and character state"
outcome:
  - "两版模型都没达到质量要求，作为失败对照保留，并据此定出下一版方案"
outcomeEn:
  - "Neither model version met the quality bar; both are kept as failed baselines and the next plan is based on them"
period: "2026"
periodEn: "2026"
status: exploration
category: ai-apps
tier: more
domains: [ai, software]
role: 独立完成
roleEn: Sole author
stack: [Hugging Face, Qwen3-14B, LoRA, SFT, A100 云服务器, Python]
stackEn: [Hugging Face, Qwen3-14B, LoRA, SFT, A100 cloud server, Python]
order: 14
verified: true
links: []
---

## 项目背景

目标是得到一个风格接近自己、能按章节计划续写的模型。小数据微调很容易背原文、串角色。

## 系统功能

- 写作模型：按场景卡续写
- Agent 流程：章节计划 → 场景执行 → 独立验收
- 验收检查实体名、重复内容和角色状态变化

## 我负责的工作

- **数据**：把 14 章正文拆成 42 张场景证据卡，按章节隔离划分训练、验证和测试，测试章节不进训练集。
- **训练**：从 Hugging Face 获取 Qwen3-14B，在 A100 云服务器上做 LoRA SFT。
- **方案对比**：v3 让一个 adapter 同时学写作、规划、评审和 JSON 输出；v4 只学写作。
- **Agent 设计**：每个场景携带角色状态，验收环节独立于写作环节，指出哪条要求没兑现。

## 难点与解决

**多角色塞进一个 adapter。** v3 输出重复、角色串线，说明多角色要分开训练。v4 只学写作，但样本重复 5 次加 3 个 epoch，小数据上仍然过拟合，AI 腔重、不按章节卡写。

## 结果

- v3、v4 都没达到质量要求，作为失败对照保留。
- 走通了 LoRA 微调从数据准备、训练到评估的全流程。

## 复盘

- 数据切分比超参更要紧。v5 计划换成 80–120 条完整场景样本、1–1.5 个 epoch、更低学习率。
