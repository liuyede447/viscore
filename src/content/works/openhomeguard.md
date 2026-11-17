---
title: OpenHomeGuard 鸿蒙智能家居
titleEn: OpenHomeGuard, a HarmonyOS Smart Home
summary: "软件杯鸿蒙智能家居：手机 App 通过加密通道控制 ESP32 上的灯光、门禁和空调。"
summaryEn: "A HarmonyOS smart-home entry for the Software Cup: a phone app controls lights, door access and air conditioning on an ESP32 over an encrypted channel."
challenge: "OpenHarmony 缺少好用的 MQTT 库，设备指令还要防窃听、防篡改。"
challengeEn: "OpenHarmony has no convenient MQTT library, and device commands must be protected against eavesdropping and tampering."
contributions:
  - "用 ArkTS 完成门禁、灯光、空调等 6 个核心页面"
  - "在鸿蒙原生 WebSocket 上实现轻量 MQTT 客户端"
  - "设计传输加密、指令加密和系统级密钥保管三层方案"
contributionsEn:
  - "Built 6 core pages in ArkTS, including door access, lighting and air conditioning"
  - "Implemented a lightweight MQTT client on the native HarmonyOS WebSocket"
  - "Designed a three-layer scheme: transport encryption, command encryption and system-level key storage"
outcome:
  - "App 页面与 MQTT 客户端完成；设备端加密联调未完成，项目暂停"
outcomeEn:
  - "App pages and the MQTT client are complete; encrypted integration on the device side is unfinished and the project is paused"
period: "2026.03 – 2026.05"
periodEn: "Mar – May 2026"
status: paused
category: robotics-embedded
tier: more
domains: [iot, embedded]
role: App 端与安全通信设计
roleEn: App side and secure-communication design
team: 团队项目
teamEn: Team project
stack: [ArkTS, ArkUI, DevEco Studio, WebSocket, MQTT 3.1.1, EMQX, TLS, ECDH, SM4 / SM3, HUKS, ESP32]
order: 10
verified: true
metrics:
  - value: 6 个
    valueEn: "6"
    label: 已完成的 App 核心页面
    labelEn: Core app pages completed
    context: 门禁、灯光、空调、环境、设备、日志
    contextEn: Door access, lighting, air conditioning, environment, devices, logs
links: []
---

## 项目背景

软件杯 A9 赛题。赛题的重点是通信安全：指令不能被窃听或篡改，密钥不能明文放在 App 里。同时 OpenHarmony 上没有好用的 MQTT 库。

## 系统功能

`鸿蒙 App ⇄ EMQX 消息中介 ⇄ ESP32 终端`

两段链路都走 TLS。

- 门禁、灯光、空调、环境、设备、日志 6 个功能页面
- 指令经两层加密传输
- ESP32 控制 LED、舵机、红外空调，读取人体感应和温湿度

## 我负责的工作

- **App 界面**：用 ArkTS / ArkUI 完成 6 个核心页面与交互。
- **MQTT 客户端**：在 OpenHarmony 原生 WebSocket 上按 MQTT 3.1.1 实现轻量客户端（CONNECT / PUBLISH / SUBSCRIBE），用 Docker 部署的 EMQX 作为消息中介。
- **安全方案**：链路用 TLS 1.3。指令层先用 ECDH（P-256）协商会话密钥，再用 HKDF-SM3 派生加密和校验两把密钥；指令用 SM4-CBC 加密，HMAC-SM3 防篡改，先加密后算 MAC，MAC 同时覆盖随机数，用来防重放。App 端密钥交给 HUKS 保管，不以明文出现在代码里。

## 难点与解决

**没有现成的 MQTT 库。** 没有引入第三方库，在原生 WebSocket 上按 MQTT 3.1.1 协议自己实现连接、发布和订阅报文。

## 结果

- App 页面、交互和 MQTT 客户端完成，整体约 70%。
- 后端网关和国密指令通道写了进程内的端到端自测脚本；ESP32 固件解密和 App 联调没有完成，项目暂停。

## 复盘

- 设备端联调没完成，国密通道只在网关进程内自测过，没有在真机上端到端验证。展示依据是后端网关源码和当时的开发记录，App 端源码不在这份归档里。
