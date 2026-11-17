---
title: Sentry 哨兵
titleEn: Sentry
summary: "Claude Code 多账号启动器：账号配置互相隔离，启动前自检不通过就不启动。"
summaryEn: "A multi-account launcher for Claude Code: account configurations are isolated from each other, and it refuses to start if the pre-launch checks fail."
challenge: "用错配置启动后很难事后发现，所以要在启动前就拦下来。"
challengeEn: "Starting with the wrong configuration is hard to notice afterwards, so it has to be stopped before launch."
contributions:
  - "为每个账号保存独立的配置快照，切换时整体替换，避免串号"
  - "设计 14 项启动前检查，关键项失败即阻止启动，运行中持续复查"
  - "用 Python 标准库手写 STUN 协议检查，不引入大依赖"
contributionsEn:
  - "Kept a separate configuration snapshot per account and swapped it as a whole on switching, so accounts never mix"
  - "Designed 14 pre-launch checks; a failed key check blocks the launch, and checks repeat while running"
  - "Hand-wrote the STUN protocol check with the Python standard library, avoiding a heavy dependency"
outcome:
  - "14 项检查耗时从约 25 s 降到约 14 s（本机自测）"
outcomeEn:
  - "Time for the 14 checks went from about 25 s to about 14 s (measured on my own machine)"
period: "2026"
periodEn: "2026"
status: completed
category: ai-apps
tier: more
domains: [software, ai]
role: 独立开发
roleEn: Sole developer
stack: [PowerShell, C#, WPF, Python socket, RFC 5389 STUN]
order: 13
verified: true
metrics:
  - value: 约 25 → 14 s
    valueEn: ~25 → 14 s
    label: 14 项启动检查耗时
    labelEn: Time for the 14 pre-launch checks
    context: 全部 14 项检查跑完的时间，本机自测
    contextEn: Time to finish all 14 checks, measured on my own machine
links: []
---

## 项目背景

同一台电脑用多个账号，手动切换容易串号；用错配置启动后，事后很难发现。

## 系统功能

- 每个账号独立的配置快照，一键切换
- 启动前 14 项检查，关键项失败就阻止启动
- 客户端运行时守护进程定期复查

## 我负责的工作

- **配置隔离**：每个账号的配置和凭证存成独立快照，切换时整体替换。
- **启动检查**：设计 14 项检查（进程、端口、网络配置、DNS 等），关键项失败就停在检查页。
- **协议实现**：其中一项检查需要 STUN 协议，用 Python 标准库 `socket` 和 `struct` 按 RFC 5389 手写报文和解析，没有引入浏览器自动化依赖。
- **桌面端**：用 PowerShell + WPF + C# 写启动器界面。

## 结果

- 14 项检查耗时从约 25 s 降到约 14 s（本机自测）。
