---
title: OrbitFiles
subtitle: 本地优先的文件整理工具，模型只给建议，每一步都能撤销
titleEn: "OrbitFiles, Local-first File Organiser"
summaryEn: "Rust + Tauri 2 desktop app where the model only proposes; every change runs as a PLAN → PREVIEW → APPLY → UNDO transaction with a crash-safe journal. MIT, 0.1.0-alpha.2."
summary: "本地优先的 AI 文件整理工具：模型只给建议，每一步操作都能预览、都能撤销。"
problem: "让大模型直接移动、删除文件很危险，一个错误建议就可能把几百个文件搬错，而且没法恢复。"
contributions:
  - "设计 PLAN → PREVIEW → APPLY → UNDO 流程：模型只读元数据，输出类型化操作，经 Rust 校验和用户确认才执行"
  - "SQLite WAL 事务日志，状态按 PREPARED → RUNNING → COMMITTED 推进，断电后可续跑或回滚"
  - "FTS5 全文检索、BLAKE3 识别重复文件；模型可接本地 Ollama 或 OpenAI 兼容接口"
  - "CI 跑 clippy、cargo test、npm test，并在干净环境里测试 MSI 安装包"
outcome:
  - "MIT 开源，版本 0.1.0-alpha.2，提供 NSIS 和 MSI 安装包"
  - "界面支持简体中文与英文"
period: "2026.08"
status: completed
domains: [software]
role: 独立开发
stack: [Rust, Tauri, React, SQLite WAL, FTS5, BLAKE3, Ollama]
featured: true
order: 7
verified: true
metrics:
  - value: 可回滚
    label: 事务日志
    context: PREPARED → RUNNING → COMMITTED，断电后可续跑或回滚
links:
  - label: GitHub 仓库（MIT）
    href: https://github.com/liuyede447/aPP
---

## 问题

让大模型帮忙整理文件很方便，但让它直接移动、删除文件很危险。一个错误的分类建议可能把几百个文件搬到错的地方，而且没法恢复。

## 设计原则

**模型不能直接动文件。** 模型只读元数据，输出分类建议。规划器把建议转换成类型化的操作，经过 Rust 侧校验、再经用户确认，才会执行。

**每一步都能撤销。** 每次操作写入 SQLite 事务日志，状态按 `PREPARED → RUNNING → COMMITTED` 推进。执行前做 Preflight 检查冲突；撤销前校验文件大小和修改时间，确认文件没被别的程序动过。中途断电，重启后可以续跑或回滚。

## 实现

- Rust 核心 + Tauri 壳 + React 界面。
- SQLite 开 WAL 模式，FTS5 做全文检索，BLAKE3 做重复文件识别。
- 模型可选接本地 Ollama 或 OpenAI 兼容接口。
- CI 跑 clippy、`cargo test`、`npm test`，并在干净环境里测试 MSI 安装包。

## 结果

以 MIT 协议开源，当前版本 0.1.0-alpha.2。核心流程是 `PLAN → PREVIEW → APPLY → UNDO`，Release 提供 NSIS 和 MSI 安装包（尚未代码签名，Windows 会提示未知发布者）。界面默认简体中文，可切换英文。
