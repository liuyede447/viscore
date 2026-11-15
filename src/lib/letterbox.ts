/**
 * letterbox 预处理与坐标反算，与 C++ 实现保持一致：
 * 缩放后尺寸四舍五入，padding 用整数除法。
 */
export type Letterbox = {
  scale: number
  resizedW: number
  resizedH: number
  padX: number
  padY: number
}

export function letterbox(srcW: number, srcH: number, inW: number, inH: number): Letterbox {
  const scale = Math.min(inW / srcW, inH / srcH)
  const resizedW = Math.round(srcW * scale)
  const resizedH = Math.round(srcH * scale)
  return {
    scale,
    resizedW,
    resizedH,
    padX: Math.floor((inW - resizedW) / 2),
    padY: Math.floor((inH - resizedH) / 2),
  }
}

/** 原图坐标 → 模型输入坐标 */
export function toModel(lb: Letterbox, x: number, y: number) {
  return { x: x * lb.scale + lb.padX, y: y * lb.scale + lb.padY }
}

/** 模型输入坐标 → 原图坐标（正确顺序：先减 padding 再除 scale） */
export function toSource(lb: Letterbox, x: number, y: number) {
  return { x: (x - lb.padX) / lb.scale, y: (y - lb.padY) / lb.scale }
}

/** 常见错误一：先除 scale 再减 padding */
export function toSourceWrongOrder(lb: Letterbox, x: number, y: number) {
  return { x: x / lb.scale - lb.padX, y: y / lb.scale - lb.padY }
}

/** 常见错误二：忘记减 padding */
export function toSourceNoPad(lb: Letterbox, x: number, y: number) {
  return { x: x / lb.scale, y: y / lb.scale }
}
