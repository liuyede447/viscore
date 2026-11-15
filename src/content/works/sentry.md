---
title: Sentry 哨兵
subtitle: Claude Code 多账号配置隔离 + 启动前环境自检，检查不过就不启动
titleEn: "Sentry, a Fail-closed Launcher for Claude Code"
summaryEn: "Keeps each account's config in its own snapshot, runs 14 pre-launch environment checks (cut from about 25 s to about 14 s), refuses to launch if any critical check fails, and keeps a watchdog running while the client is open."
summary: "Claude Code 多账号启动器：每个账号配置隔离，启动前跑 14 项环境自检，检查不过就不启动。"
problem: "同一台电脑用多个账号，手动切换容易串号；用错配置启动后，事后很难发现。"
contributions:
  - "每个账号的配置与凭证存成独立快照，切换时整体替换"
  - "14 项启动前检查，关键项失败即阻断；运行期守护进程定期复查"
  - "用 Python socket / struct 按 RFC 5389 手写 STUN 报文，不引入浏览器自动化依赖"
  - "Windows 端用 PowerShell + WPF + C# 写启动器"
outcome:
  - "14 项检查耗时从约 25 s 降到约 14 s（本机自测）"
period: "2026"
status: completed
domains: [software, ai]
role: 独立开发
stack: [PowerShell, C#, WPF, Python socket, RFC 5389 STUN, Windows 桌面]
featured: false
order: 9
verified: true
metrics:
  - value: 25 → 14 s
    label: 14 项启动检查耗时
    context: 全部 14 项检查跑完的时间，个人电脑上的自测
links: []
---

## 问题

同一台电脑上要用几个 Claude Code 账号，每个账号有自己的配置目录和登录凭证。手动切换容易串号，用错账号的配置去启动，事后很难发现。

## 设计

**宁可不启动，也不带着问题启动。** 启动器先跑 14 项检查：相关进程和端口是否正常、网络配置是否和当前账号的设定一致、DNS 和 IPv6 设置有没有偏离、守护进程是否在线等。任意一项关键检查失败，就停在检查页，不拉起客户端。

- **配置隔离**：给每个工作环境维护独立的配置快照，降低启动时读错配置的概率。
- **运行期守护**：客户端打开后，守护进程定期复查关键项，发现环境变了就暂停会话。
- **自己写协议，不引大依赖**：其中一项检查要用 STUN 协议，没有引入浏览器自动化，直接用 Python 标准库的 `socket` 和 `struct` 按 RFC 5389 拼报文、解析响应。
- **提速**：14 项检查全部跑完原来约 25 秒，优化后约 14 秒。

## 用到的能力

Windows 桌面工具开发（PowerShell + WPF + C# 启动器）、网络协议的字节级实现、"失败即停止"的安全设计。
