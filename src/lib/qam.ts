/**
 * 方形 M-QAM + AWGN 的仿真与理论误码率。
 * 平均符号能量归一化为 Es = 1，格雷映射，逐轴最近判决。
 */

export type QamOrder = 4 | 16 | 64

/** 可复现的伪随机数（mulberry32） */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 标准正态（Box–Muller） */
export function gaussian(rand: () => number) {
  let u = 0
  while (u === 0) u = rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** 互补误差函数，Numerical Recipes 的切比雪夫近似，相对误差 < 1.2e-7 */
export function erfc(x: number) {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.5 * z)
  const poly =
    -z * z -
    1.26551223 +
    t *
      (1.00002368 +
        t *
          (0.37409196 +
            t *
              (0.09678418 +
                t *
                  (-0.18628806 +
                    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
  const r = t * Math.exp(poly)
  return x >= 0 ? r : 2 - r
}

export const qfunc = (x: number) => 0.5 * erfc(x / Math.SQRT2)

export const bitsPerSymbol = (m: QamOrder) => Math.log2(m)

/** 每一轴的电平数 L = √M 与半间距 d（使 Es = 1） */
export function axis(m: QamOrder) {
  const L = Math.round(Math.sqrt(m))
  const d = Math.sqrt(3 / (2 * (L * L - 1)))
  return { L, d, k: Math.log2(L) }
}

export const gray = (i: number) => i ^ (i >> 1)

export function level(i: number, L: number, d: number) {
  return (2 * i - L + 1) * d
}

export function decide(v: number, L: number, d: number) {
  const i = Math.round((v / d + L - 1) / 2)
  return Math.min(L - 1, Math.max(0, i))
}

function popcount(x: number) {
  let c = 0
  while (x) {
    x &= x - 1
    c++
  }
  return c
}

/** 理论符号错误率（精确式） */
export function theorySer(m: QamOrder, ebn0Db: number) {
  const { L } = axis(m)
  const esn0 = 10 ** (ebn0Db / 10) * bitsPerSymbol(m)
  const p = 2 * (1 - 1 / L) * qfunc(Math.sqrt((3 * esn0) / (m - 1)))
  return 1 - (1 - p) ** 2
}

/** 理论误比特率（格雷映射近似 BER ≈ SER / log2 M，中高信噪比下很准） */
export function theoryBer(m: QamOrder, ebn0Db: number) {
  return theorySer(m, ebn0Db) / bitsPerSymbol(m)
}

export type SimResult = {
  /** 交错存放 [I0, Q0, I1, Q1, ...] 的接收点 */
  points: Float32Array
  /** 每个点是否判错，用于着色 */
  wrong: Uint8Array
  symbolErrors: number
  bitErrors: number
  symbols: number
  bits: number
}

export function simulate(m: QamOrder, ebn0Db: number, symbols: number, seed = 1): SimResult {
  const { L, d, k } = axis(m)
  const rand = rng(seed)
  const esn0 = 10 ** (ebn0Db / 10) * bitsPerSymbol(m)
  const sigma = Math.sqrt(1 / esn0 / 2) // 每维噪声标准差 √(N0/2)，Es = 1
  const points = new Float32Array(symbols * 2)
  const wrong = new Uint8Array(symbols)
  let symbolErrors = 0
  let bitErrors = 0
  for (let n = 0; n < symbols; n++) {
    const iIdx = Math.floor(rand() * L)
    const qIdx = Math.floor(rand() * L)
    const rxI = level(iIdx, L, d) + sigma * gaussian(rand)
    const rxQ = level(qIdx, L, d) + sigma * gaussian(rand)
    points[2 * n] = rxI
    points[2 * n + 1] = rxQ
    const dI = decide(rxI, L, d)
    const dQ = decide(rxQ, L, d)
    if (dI !== iIdx || dQ !== qIdx) {
      symbolErrors++
      wrong[n] = 1
    }
    const sent = (gray(iIdx) << k) | gray(qIdx)
    const got = (gray(dI) << k) | gray(dQ)
    bitErrors += popcount(sent ^ got)
  }
  return { points, wrong, symbolErrors, bitErrors, symbols, bits: symbols * bitsPerSymbol(m) }
}
