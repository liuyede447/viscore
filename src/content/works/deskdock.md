---
title: DeskDock 桌面 Dock
subtitle: 单文件 C# WinForms 的 Windows Dock 与全屏启动台，用 Claude Code 迭代 31 轮
titleEn: "DeskDock, a Native Dock for Windows"
summaryEn: "A 5,267-line single-file C# WinForms dock with Gaussian hover magnification, eight auto-sorted icon categories, a full-screen launcher and AppBar taskbar takeover, built in 31 rounds of AI-assisted iteration."
summary: "Windows 原生 Dock 与全屏启动台：单文件 C# WinForms，借助 Claude Code 快速迭代。"
problem: "系统任务栏不分类，桌面图标一多就乱；现成的 Dock 工具多基于 Electron，常驻内存偏大。"
contributions:
  - "单文件 C# WinForms 直接调用 Win32 API，不依赖第三方库"
  - "实现高斯衰减悬停放大（最大 1.75×）和防溢出自动缩放（最小约 45%）"
  - "桌面 8 类自动分类、全屏启动台、AppBar 接管任务栏，附带音量和电源操作"
  - "用 Claude Code 一天内迭代 31 轮"
outcome:
  - "5,267 行，编译通过、运行正常"
  - "尚未逐项截图验证，还缺工程文件与 README"
period: "2026.10"
status: in-progress
domains: [software, ai]
role: 独立开发（AI 协作）
stack: [C#, WinForms, Win32 API, AppBar, Claude Code]
featured: false
order: 11
verified: true
metrics:
  - value: "5,267 行"
    label: 单文件 C#
    context: DeskDock.cs，不依赖第三方库；行数来自开发笔记
  - value: 1.75×
    label: 悬停最大放大
    context: 按光标距离做高斯衰减，图标多时整体最小缩到约 45%
links: []
---

## 想解决什么

Windows 自带任务栏不分类，桌面图标一多就乱。现成的 Dock 工具大多基于 Electron，常驻内存偏大。目标是做一个原生、轻量、自己能改的 Dock。

## 做了什么

- **悬停放大**：按光标到每个图标中心的距离做高斯衰减，最大放大 1.75 倍。图标太多时自动整体缩小，最小约 45%，保证放大后也不超出屏幕。
- **自动分类**：桌面上的东西自动分成 8 类，比如程序、文件夹、文档、图片。
- **全屏启动台**：类似 macOS 的 Launchpad。
- **接管任务栏**：注册为 AppBar 并隐藏系统任务栏；Dock 上带音量和电源操作。
- **动态壁纸**：另写了一个渲染工具 `Render.cs`。

## 怎么做的

2026 年 10 月 11 日一天里，用 Claude Code 做了 31 轮大改，目录里留着 v1 到 v8 的备份。所有逻辑放在一个 `DeskDock.cs` 文件里，直接调 Win32 API。

## 状态

编译通过、进程运行正常。实际效果还没有逐项截图验证，也还没补工程文件和 README。
