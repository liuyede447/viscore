import { describe, expect, it } from 'vitest'
import { axis, decide, erfc, gray, level, qfunc, simulate, theoryBer, theorySer } from '../../src/lib/qam'

describe('qam math', () => {
  it('erfc matches known values', () => {
    expect(erfc(0)).toBeCloseTo(1, 6)
    expect(erfc(1)).toBeCloseTo(0.157299207, 6)
    expect(erfc(-1)).toBeCloseTo(1.842700793, 6)
  })

  it('Q(3) ≈ 1.35e-3', () => {
    expect(qfunc(3)).toBeCloseTo(0.0013499, 6)
  })

  it.each([4, 16, 64] as const)('%i-QAM constellation has unit average energy', (m) => {
    const { L, d } = axis(m)
    let e = 0
    for (let i = 0; i < L; i++) for (let q = 0; q < L; q++) e += level(i, L, d) ** 2 + level(q, L, d) ** 2
    expect(e / m).toBeCloseTo(1, 10)
  })

  it('gray neighbours differ by one bit', () => {
    for (let i = 0; i < 7; i++) {
      const x = gray(i) ^ gray(i + 1)
      expect(x & (x - 1)).toBe(0)
    }
  })

  it('decision inverts level and clamps outliers', () => {
    const { L, d } = axis(16)
    for (let i = 0; i < L; i++) expect(decide(level(i, L, d), L, d)).toBe(i)
    expect(decide(99, L, d)).toBe(L - 1)
    expect(decide(-99, L, d)).toBe(0)
  })

  it('QPSK BER theory ≈ Q(sqrt(2 Eb/N0))', () => {
    const eb = 10 ** (6 / 10)
    expect(theoryBer(4, 6) / qfunc(Math.sqrt(2 * eb))).toBeCloseTo(1, 2)
  })

  it.each([
    [4, 4],
    [16, 8],
    [64, 12],
  ] as const)('%i-QAM simulated SER tracks theory at %i dB', (m, db) => {
    const sim = simulate(m, db, 200_000, 7)
    const ser = sim.symbolErrors / sim.symbols
    const th = theorySer(m, db)
    expect(Math.abs(ser - th) / th).toBeLessThan(0.08)
  })

  it('is deterministic for a fixed seed', () => {
    expect(simulate(16, 10, 1000, 3).bitErrors).toBe(simulate(16, 10, 1000, 3).bitErrors)
  })
})
