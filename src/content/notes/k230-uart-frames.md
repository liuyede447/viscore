---
title: K230 串口帧的三次迭代
description: 巡线只发一行角度，2025 年加了帧头帧尾，2026 年把数值归一化到 ±1 并改成 20 ms 一帧。
topic: 嵌入式
tags: [K230, UART, 通信协议, MicroPython, 电赛]
created: 2026-06-06
updated: 2026-11-15
related: []
---

三个项目的硬件一样：FPIOA 11 号脚复用为 `UART2_TXD`，12 号脚为 `UART2_RXD`，115200，8N1。变的是帧格式。

## 三种帧

| 项目 | 帧 | 字段 | 周期 |
|---|---|---|---|
| 巡线小车 | `"<角度>\n"` | 偏转角，度 | 每帧图像一次 |
| 2025 E 题瞄准 | `55` + `"x,y,flag"` + `66` | 目标像素坐标，flag | 1.5 s |
| 2026 H 题钢球 | `44 55` + `"%+.4f,%+.4f,%d,%d"` + `66` | 位置、速度偏差，均在 [−1, 1]，两个标志位 | 20 ms |

## 为什么负载用 ASCII

- 主控不用处理大小端和浮点格式。
- 串口助手里能直接读，调试快。
- 帧头帧尾用原始字节（`0x44`、`0x55`、`0x66`），不会和负载里的数字、符号、逗号冲突。

代价是带宽：一帧二十多个字节，对 115200 波特率来说完全够用。

钢球帧的实际字节，位置 +0.1234、速度偏差 −0.0567 时：

```text
44 55 2B 30 2E 31 32 33 34 2C 2D 30 2E 30 35 36 37 2C 30 2C 30 66
      +  0  .  1  2  3  4  ,  -  0  .  0  5  6  7  ,  0  ,  0
```

## 代码

```python
# K230 CanMV MicroPython
from machine import UART, FPIOA

fpioa = FPIOA()
fpioa.set_function(11, FPIOA.UART2_TXD)
fpioa.set_function(12, FPIOA.UART2_RXD)
uart = UART(UART.UART2, baudrate=115200, bits=UART.EIGHTBITS,
            parity=UART.PARITY_NONE, stop=UART.STOPBITS_ONE)

def clamp(v, lo, hi):
    return lo if v < lo else hi if v > hi else v

def build_uart_frame(x_offset, velocity_error, flag1, flag2):
    x_offset = clamp(float(x_offset), -1.0, 1.0)
    velocity_error = clamp(float(velocity_error), -1.0, 1.0)
    if abs(x_offset) < 0.00005:        # 避免打印出 -0.0000
        x_offset = 0.0
    if abs(velocity_error) < 0.00005:
        velocity_error = 0.0
    payload = "%+.4f,%+.4f,%d,%d" % (x_offset, velocity_error, int(flag1), int(flag2))
    return b"\x44\x55" + payload.encode() + b"\x66"
```

## 踩过的坑

- **`%+.4f` 会打出 `-0.0000`。** 主控解析出的符号会跳。绝对值小于 0.00005 先归零。
- **整包判断会丢帧。** 2025 年的接收端一次 `read(64)` 再判断首尾字节，碰到半帧或粘包就丢。2026 年换成逐字节状态机。
- **丢检时停发，而不是发无效帧。** 主控要自己做超时：超过几个周期没收到，就当目标丢失。这是接口约定，两边都要写进文档。
- **`print` 会拖慢帧率。** 它走 IDE 的虚拟串口，比赛版本要关掉调试输出。
- **三种帧都没有校验和。** 现在靠帧头和长度上限（48 字节）丢坏帧。线长或干扰大的场合，应该加 CRC。
