---
title: OpenHomeGuard 鸿蒙智能家居
subtitle: 软件杯 A9 · ArkTS 控制界面与 ESP32 物联网通信原型
titleEn: "OpenHomeGuard, a HarmonyOS Smart-home Prototype"
summaryEn: "Designed an ArkTS control app with six core pages and mapped out MQTT, transport encryption, and HUKS-backed key management for an ESP32 smart-home system. Device-side integration was not completed."
summary: "软件杯 A9 鸿蒙智能家居：ArkTS App 通过加密 MQTT 控制 ESP32 上的灯光、舵机、空调红外和各类传感器。"
problem: "赛题的重点是通信安全：指令不能被窃听或篡改，密钥不能明文放在 App 里；而 OpenHarmony 上没有好用的 MQTT 库。"
contributions:
  - "用 ArkTS 完成门禁、灯光、空调、环境、设备、日志 6 个页面"
  - "在 OpenHarmony 原生 WebSocket 上手写轻量 MQTT 3.1.1 客户端（CONNECT / PUBLISH / SUBSCRIBE）"
  - "设计两层加密：TLS 1.3 传输 + AES-256-GCM 指令负载，密钥交给 HUKS 保管"
  - "Docker 部署 EMQX 5.8；ESP32 接 LED×6、舵机×3、PIR、DHT11 和红外发射头"
outcome:
  - "App 页面与交互完成，整体约 70%，目前暂停"
  - "后端实时推送、ESP32 固件里的 TLS 与 GCM 解密尚未完成"
period: "2026.03 – 2026.05"
status: paused
domains: [iot, embedded]
role: App 端与安全通信设计
team: 团队项目
stack: [ArkTS, ArkUI, DevEco Studio, WebSocket, MQTT 3.1.1, EMQX, TLS, AES-GCM, HUKS, ESP32]
featured: true
order: 6
verified: true
metrics:
  - value: 6 页
    label: 已完成的鸿蒙 App 核心页面
    context: 软件杯项目记录中的界面及交互原型
links: []
---

## 想解决什么

把门禁、照明、空调和环境状态集中到一个鸿蒙应用中，并给设备指令设计一条安全的传输链路。

## 我做了什么

- 用 DevEco Studio、ArkTS 和 ArkUI 完成六个核心页面与交互原型。
- 在 App 侧设计轻量 MQTT 客户端方案，对接 OpenHarmony WebSocket；用 EMQX 作为消息中介，对接 ESP32 设备端。
- 设计了 TLS 传输、AES-GCM 指令负载加密和 HUKS 密钥管理，分别处理链路、负载和密钥存储。

## 架构

```
ArkTS App ──WSS / TLS 1.3──▶ EMQX Broker（Docker）◀──MQTTS / TLS 1.3── ESP32 终端
   │ HUKS 保管密钥                                     │ LED×6 · 舵机×3 · PIR · DHT11 · 红外发射
   └──────────── AES-256-GCM 加密的 JSON 指令 ────────────┘
```

两层加密各管一件事：TLS 1.3 防链路窃听，GCM 的认证标签能发现指令被篡改，HUKS 让密钥不以明文出现在代码里。红外发射头能控美的、格力空调。

## 做到哪一步

项目目前暂停。可追溯到原型界面、交互和通信方案；真实后端推送、ESP32 侧的加密联调未完成。源码目前未找到，这里按当时的开发记录展示。
