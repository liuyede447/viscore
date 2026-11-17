---
title: DeskDock
titleEn: DeskDock
summary: "Windows 原生 Dock 和全屏启动台，不依赖 Electron，常驻内存轻。"
summaryEn: "A native Windows dock and full-screen launcher, built without Electron and light on resident memory."
challenge: "在纯 WinForms 里做出流畅的悬停放大，并稳定接管系统任务栏。"
challengeEn: "Getting smooth hover magnification in plain WinForms and taking over the system taskbar reliably."
contributions:
  - "实现悬停放大，图标多时自动整体缩放，不超出屏幕"
  - "桌面内容自动分成 8 类，接管系统任务栏"
  - "借助 Claude Code 一天内迭代 31 轮完成"
contributionsEn:
  - "Implemented hover magnification, with automatic overall scaling so many icons never run off the screen"
  - "Sorted desktop items into 8 categories automatically and took over the system taskbar"
  - "Finished in 31 iterations within one day, working with Claude Code"
outcome:
  - "开发完成，编译运行正常"
outcomeEn:
  - "Development complete; it builds and runs correctly"
period: "2026.10"
periodEn: "Oct 2026"
status: completed
category: ai-apps
tier: more
domains: [software, ai]
role: 独立开发（AI 协作）
roleEn: Sole developer (AI-assisted)
stack: [C#, WinForms, Win32 API, AppBar, Claude Code]
order: 12
verified: true
metrics:
  - value: 1.75×
    label: 悬停最大放大
    labelEn: Maximum hover magnification
    context: 按光标距离做高斯衰减，图标多时整体最小缩到约 45%
    contextEn: Gaussian falloff by cursor distance; with many icons the whole bar scales down to about 45% at minimum
links: []
---

## 项目背景

系统任务栏不分类，桌面图标一多就乱；现成的 Dock 工具大多基于 Electron，常驻内存偏大。目标是做一个原生、常驻内存轻、自己能改的 Dock。

## 系统功能

- 悬停放大的 Dock 栏
- 桌面内容自动分成 8 类
- 全屏启动台
- 接管系统任务栏，带音量和电源操作

## 我负责的工作

- **悬停放大**：按光标到每个图标中心的距离做高斯衰减，最大放大 1.75 倍；图标太多时整体自动缩小，最小约 45%，保证放大后不超出屏幕。
- **系统集成**：直接调用 Win32 API，注册为 AppBar 并隐藏系统任务栏，不依赖第三方库。
- **AI 协作开发**：用 Claude Code 一天内迭代 31 轮。

## 结果

- 开发完成，编译通过、运行正常。

## 复盘

- 工程文件和 README 还没补，暂时没法给别人直接构建。
