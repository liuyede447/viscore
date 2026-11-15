---
title: OpenHomeGuard 鸿蒙智能家居
subtitle: 软件杯 A9 · ArkTS 控制界面与 ESP32 物联网通信原型
titleEn: "OpenHomeGuard, a HarmonyOS Smart-home Prototype"
summaryEn: "Designed an ArkTS control app with six core pages and mapped out MQTT, transport encryption, and HUKS-backed key management for an ESP32 smart-home system. Device-side integration was not completed."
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

## 做到哪一步

项目目前暂停。可追溯到原型界面、交互和通信方案；真实后端推送、ESP32 侧的加密联调未完成。源码目前未找到，这里按当时的开发记录展示。
