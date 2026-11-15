import { describe, expect, it } from 'vitest'
import { letterbox, toModel, toSource, toSourceNoPad, toSourceWrongOrder } from '../../src/lib/letterbox'

describe('letterbox', () => {
  const lb = letterbox(1440, 1080, 640, 640)

  it('matches the 1440×1080 → 640×640 case from the C++ pipeline', () => {
    expect(lb.scale).toBeCloseTo(0.4444, 4)
    expect(lb.resizedW).toBe(640)
    expect(lb.resizedH).toBe(480)
    expect(lb.padX).toBe(0)
    expect(lb.padY).toBe(80)
  })

  it('round-trips source → model → source', () => {
    const m = toModel(lb, 1000, 300)
    const s = toSource(lb, m.x, m.y)
    expect(s.x).toBeCloseTo(1000, 6)
    expect(s.y).toBeCloseTo(300, 6)
  })

  it('wrong orders produce the documented offsets', () => {
    const m = toModel(lb, 720, 540)
    expect(toSourceNoPad(lb, m.x, m.y).y - 540).toBeCloseTo(80 / lb.scale, 6)
    expect(toSourceWrongOrder(lb, m.x, m.y).y - 540).toBeCloseTo(80 / lb.scale - 80, 6)
  })
})
