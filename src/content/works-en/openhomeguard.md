## Background

Software Cup problem A9. The problem centres on communication security: commands must not be readable or alterable in transit, and keys must not sit in the app in plain text. On top of that, OpenHarmony has no convenient MQTT library.

## What the system does

`HarmonyOS app ⇄ EMQX broker ⇄ ESP32 device`

Both legs run over TLS.

- Six feature pages: door access, lighting, air conditioning, environment, devices and logs
- Commands travel under two layers of encryption
- The ESP32 drives LEDs, a servo and an infrared air conditioner, and reads motion, temperature and humidity

## My work

- **App interface**: built the 6 core pages and their interactions in ArkTS / ArkUI.
- **MQTT client**: implemented a lightweight MQTT 3.1.1 client (CONNECT / PUBLISH / SUBSCRIBE) on the native OpenHarmony WebSocket, with EMQX deployed in Docker as the broker.
- **Security scheme**: designed two layers of encryption. TLS 1.3 protects the link against eavesdropping, and the AES-256-GCM authentication tag reveals a tampered command; keys are held by HUKS and never appear in the code in plain text.

## Problems and fixes

**No ready-made MQTT library.** Rather than bring in a third-party library, I implemented the connect, publish and subscribe packets myself on the native WebSocket, following the MQTT 3.1.1 specification.

## Results

- App pages, interactions and the MQTT client are complete; about 70% overall.
- Real-time push from the backend and TLS plus GCM decryption in the ESP32 firmware are unfinished, and the project is paused.

## Retrospective

- Device-side integration was never finished, so the security scheme has not been verified end to end. The source code has not been located for now; this page is based on the development records from that time.
