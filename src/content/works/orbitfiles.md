---
title: OrbitFiles
titleEn: OrbitFiles
summary: "本地优先的 AI 文件整理工具：模型只给建议，每一步都能预览、都能撤销。"
summaryEn: "A local-first AI file organiser: the model only makes suggestions, and every step can be previewed and undone."
challenge: "大模型一次错误的分类建议，可能把几百个文件搬错且无法恢复。"
challengeEn: "One wrong classification from the model could move hundreds of files to the wrong place with no way back."
contributions:
  - '设计"计划 → 预览 → 执行 → 撤销"流程，模型不能直接动文件'
  - "用事务日志记录每次操作，中途断电可以续跑或回滚"
  - "配好 CI 和安装包测试，发布开源版本"
contributionsEn:
  - "Designed the plan → preview → apply → undo flow, so the model can never touch files directly"
  - "Recorded every operation in a transaction log; after a power cut a run can resume or roll back"
  - "Set up CI and installer tests and published the open-source release"
outcome:
  - "MIT 开源，已发布 0.1.0-alpha.2，提供 Windows 安装包"
outcomeEn:
  - "MIT-licensed; 0.1.0-alpha.2 released with Windows installers"
period: "2026.08"
periodEn: "Aug 2026"
status: completed
category: ai-apps
tier: featured
domains: [software]
role: 独立开发
roleEn: Sole developer
stack: [Rust, Tauri, React, SQLite WAL, FTS5, BLAKE3, Ollama]
order: 7
verified: true
links:
  - label: GitHub 仓库（MIT）
    labelEn: GitHub repository (MIT)
    href: https://github.com/liuyede447/aPP
---

## 项目背景

让大模型帮忙整理文件很方便，但让它直接移动、删除文件很危险：一个错误的分类建议可能把几百个文件搬错，而且没法恢复。

## 系统功能

`扫描元数据 → 模型给出分类建议 → 生成操作计划 → 用户预览确认 → 执行 → 可撤销`

- AI 分类建议（本地 Ollama 或 OpenAI 兼容接口）
- 执行前预览所有操作和冲突
- 任意一步可撤销，中途断电可续跑或回滚
- 全文检索、重复文件识别
- 简体中文 / 英文界面

## 我负责的工作

- **安全流程**：设计 PLAN → PREVIEW → APPLY → UNDO。模型只读元数据，输出分类建议；规划器把建议转成类型化操作，经 Rust 侧校验和用户确认才执行。
- **事务日志**：用 SQLite WAL 记录每次操作，状态按 PREPARED → RUNNING → COMMITTED 推进；执行前做 Preflight 冲突检查，撤销前校验文件大小和修改时间，确认文件没被别的程序动过。
- **检索与去重**：FTS5 做全文检索，BLAKE3 识别重复文件。
- **工程化**：CI 跑 clippy、cargo test、npm test，并在干净环境里测试 MSI 安装包。

## 难点与解决

**撤销时文件已经被别人改了怎么办。** 撤销前先比对文件大小和修改时间，不一致就不覆盖，避免撤销操作反过来破坏用户的新改动。

## 结果

- MIT 开源，版本 0.1.0-alpha.2，Release 提供 NSIS 和 MSI 安装包。

## 复盘

- 安装包还没有代码签名，Windows 会提示未知发布者。
