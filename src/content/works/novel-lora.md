---
title: 小说写作 Agent 与模型微调
subtitle: 用自己的章节训 LoRA，并把规划、写作和验收拆成不同环节
titleEn: "LoRA Fine-tuning a 14B Model for Fiction Writing"
summaryEn: "LoRA SFT on Qwen3-14B with the author's own chapters. A single adapter for writer, planner, critic and JSON roles collapsed into repetition, so v4 trained a writer-only adapter on 42 scene cards with chapter-isolated splits. v4 still failed quality checks; v5 is planned with fuller scene samples and a lower learning rate."
summary: "用自己写的 14 章小说，在 Qwen3-14B 上做 LoRA 微调，目标是得到风格接近自己、能按章节计划续写的模型。"
problem: "小数据微调很容易背原文、串角色；多角色（写作、规划、评审、JSON）塞进一个 adapter 时输出重复、混乱。"
contributions:
  - "从 Hugging Face 获取 Qwen3-14B，在 A100 云服务器上做 LoRA SFT"
  - "把 14 章正文拆成 42 张场景证据卡，按章节隔离划分训练 90 / 验证 18 / 测试 18"
  - "对比多角色单 adapter（v3）与只学写作（v4）两种方案"
  - "设计小说 Agent 的流程：章节计划 → 场景执行 → 独立验收，验收检查实体名、重复内容和角色状态变化"
  - "根据失败原因制定 v5：更完整的场景样本、更低学习率、更少 epoch"
outcome:
  - "v3、v4 都没达到质量要求，作为失败对照保留"
  - "走通 LoRA 微调的数据准备、训练、评估全流程，学会识别小数据过拟合"
period: "2026"
status: exploration
domains: [ai, software]
role: 独立完成
stack: [Hugging Face, Qwen3-14B, LoRA, SFT, A100 云服务器, Python]
featured: false
order: 8
verified: true
metrics:
  - value: 90 / 18 / 18
    label: 训练 / 验证 / 隔离测试
    context: v4，按章节完全隔离，测试章节不出现在训练里
links: []
---

## 目标

用自己写的 14 章小说和拆书数据，微调一个能接着写、风格接近自己的模型。

## 迭代

- **v3：一个 LoRA 学四个角色。** 写作、规划、评审和 JSON 输出放在同一个 LoRA 里训练。结果是重复、角色串线，留作失败对照。
- **v4：只学写作。** 14 章拆成 42 张场景证据卡，训练 90 条、验证 18 条、隔离测试 18 条，按章节切分，测试章节不进训练集。学习率 8e-5，3 个 epoch，样本重复 5 次。训练完仍不合格：AI 腔重，不按章节卡写。
- **v5（计划）：** 换成 80–120 条完整场景样本，1–1.5 个 epoch，学习率降到 2e-5 左右，LoRA r=16。

## 学到的

数据切分比超参更要紧：样本重复 5 次加 3 个 epoch，小数据上很容易背下原文。多角色要分开训练，不能塞进一个 adapter。

## Agent 工作流

把一个「写完一整章」的指令拆成章节计划、场景执行和独立验收。每个场景携带角色状态；验收检查实体名、重复内容和状态变化，再由人抽检。工具的价值是指出哪条要求没兑现，让作者知道从哪里返工。

## 环境

基座从 Hugging Face 拉取，在 A100 云服务器上训练。也探索过模型量化与剪枝；当前记录没有足够的同口径结果来断言压缩后的生成质量或速度提升。下一步计划对比合并后的 FP16 与 AWQ，区分训练数据和量化带来的影响。
