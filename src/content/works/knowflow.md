---
title: KnowFlow
titleEn: KnowFlow
summary: "个人知识库与问答系统：上传文档后可以检索、提问，并自动生成文档关系图谱。"
summaryEn: "A personal knowledge base with question answering: upload documents, search and ask, and get an automatically built graph of how the documents relate."
challenge: '"Orin NX"和"Orin Nano"在向量空间里很近，只靠向量检索容易给错。'
challengeEn: '"Orin NX" and "Orin Nano" sit close together in vector space, so vector search alone easily returns the wrong one.'
contributions:
  - "实现多格式文档解析、分块和向量检索"
  - "增加关键词检索通道，解决型号、专有名词的漏召回"
  - "让模型只依据检索片段作答，用户 API Key 加密存储"
contributionsEn:
  - "Implemented multi-format document parsing, chunking and vector retrieval"
  - "Added a keyword retrieval channel for model numbers and proper nouns that vector search misses"
  - "Made the model answer only from retrieved passages; user API keys are stored encrypted"
outcome:
  - "系统完整可用，前后端都由本人完成"
outcomeEn:
  - "The system is complete and usable; front end and back end are both my own work"
period: "2026.08"
periodEn: "Aug 2026"
status: completed
category: ai-apps
tier: more
domains: [software, ai]
role: 独立设计，AI 辅助实现
roleEn: Sole designer, implemented with AI assistance
stack: [Vue 3, TypeScript, ECharts, FastAPI, SQLAlchemy, BGE-M3, FAISS, BM25, NetworkX, DeepSeek API]
order: 11
verified: true
links: []
---

## 项目背景

只用向量检索时，器件型号、专有名词容易漏召回：Orin NX 和 Orin Nano 在向量空间里很近，用户要的却是精确的那一个。

## 系统功能

`上传文档 → 解析分块 → 向量 + 关键词两路检索 → 模型基于片段作答`

- PDF / Word / PPT / Markdown 上传与解析
- 混合检索问答
- 文档关系图谱
- 用户 API Key 加密存储

## 我负责的工作

- **检索**：文档解析分块后用 BGE-M3 向量化，存入 FAISS；另开一路 BM25 关键词检索，两路加权融合打分。
- **问答**：DeepSeek 只基于检索到的片段作答，降低胡编。
- **图谱**：让模型判断文档之间的引用和演进关系，用 NetworkX 建图，ECharts 展示。
- **安全**：用户的 API Key 用 Fernet 加密存储。
- **全栈**：前端 Vue 3，后端 FastAPI。

## 难点与解决

**型号类查询漏召回。** 向量检索擅长语义相近，不擅长精确匹配。加一路关键词检索补上精确匹配，两路融合后再排序。

## 结果

- 系统完整可用，前后端都由本人完成。
