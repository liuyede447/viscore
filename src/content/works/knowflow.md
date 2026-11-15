---
title: KnowFlow
subtitle: 个人知识库与 RAG 问答，向量和关键词两路检索融合
titleEn: "KnowFlow, a Personal RAG Knowledge Base"
summaryEn: "Vue 3 + FastAPI knowledge base with hybrid retrieval: BGE-M3 vectors in FAISS fused 0.6/0.4 with BM25, answers generated through an LLM API, API keys encrypted at rest."
period: "2026.08"
status: completed
domains: [software, ai]
role: 独立开发
stack: [Vue 3, TypeScript, ECharts, FastAPI, SQLAlchemy, BGE-M3, FAISS, BM25, NetworkX, DeepSeek API]
featured: false
order: 6
verified: true
metrics:
  - value: 0.6 / 0.4
    label: 语义 / 关键词融合权重
    context: BGE-M3 向量通道与 BM25 通道加权打分
  - value: ≈ 9,400 行
    label: 代码规模
    context: 前后端合计
links: []
---

## 问题

只用向量检索时，专有名词、器件型号这类查询容易漏召回：`Orin NX` 和 `Orin Nano` 在向量空间里很近，但用户要的是精确的那一个。

## 方案

- PDF、Word、PPT、Markdown 解析后分块，BGE-M3 向量化存入 FAISS。
- 另开一路 BM25 关键词检索，两路按 0.6 / 0.4 融合打分。
- DeepSeek 只基于检索到的片段作答。
- 让模型判断文档之间的引用和演进关系，用 NetworkX 建成知识图谱展示。
- 用户的 API Key 用 Fernet 加密存储。

## 结果

完整可用，前后端约 9,400 行。
