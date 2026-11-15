import { useEffect, useMemo, useRef, useState } from 'react'
import { axis, level, simulate, theoryBer, theorySer, type QamOrder } from '@/lib/qam'
import './lab.css'

const ORDERS: QamOrder[] = [4, 16, 64]
const N_PLOT = 4000
const N_STAT = 60000

function fmt(x: number) {
  if (x === 0) return '0'
  if (x >= 0.01) return x.toFixed(4)
  return x.toExponential(2)
}

export default function QamLab() {
  const [m, setM] = useState<QamOrder>(16)
  const [ebn0, setEbn0] = useState(10)
  const [seed, setSeed] = useState(1)
  const canvas = useRef<HTMLCanvasElement>(null)

  // 统计用大样本，绘图只画前 N_PLOT 个点
  const sim = useMemo(() => simulate(m, ebn0, N_STAT, seed), [m, ebn0, seed])
  const ber = sim.bitErrors / sim.bits
  const ser = sim.symbolErrors / sim.symbols
  const thBer = theoryBer(m, ebn0)
  const thSer = theorySer(m, ebn0)

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const size = c.clientWidth
    c.width = size * dpr
    c.height = size * dpr
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, size, size)
    const range = 1.55
    const px = (v: number) => ((v + range) / (2 * range)) * size
    const py = (v: number) => ((range - v) / (2 * range)) * size

    // 判决边界
    const { L, d } = axis(m)
    g.strokeStyle = 'rgba(167,177,187,0.14)'
    g.lineWidth = 1
    for (let i = 1; i < L; i++) {
      const b = (2 * i - L) * d
      g.beginPath()
      g.moveTo(px(b), 0)
      g.lineTo(px(b), size)
      g.moveTo(0, py(b))
      g.lineTo(size, py(b))
      g.stroke()
    }
    // 坐标轴
    g.strokeStyle = 'rgba(167,177,187,0.35)'
    g.beginPath()
    g.moveTo(px(0), 0)
    g.lineTo(px(0), size)
    g.moveTo(0, py(0))
    g.lineTo(size, py(0))
    g.stroke()

    // 接收点：判对青色，判错琥珀色
    const r = m === 64 ? 1 : 1.3
    for (let n = 0; n < N_PLOT; n++) {
      g.fillStyle = sim.wrong[n] ? 'rgba(226,179,110,0.9)' : 'rgba(127,209,193,0.42)'
      g.fillRect(px(sim.points[2 * n]) - r / 2, py(sim.points[2 * n + 1]) - r / 2, r, r)
    }
    // 理想星座点
    g.strokeStyle = '#e4e9ee'
    g.lineWidth = 1.2
    for (let i = 0; i < L; i++)
      for (let q = 0; q < L; q++) {
        const x = px(level(i, L, d))
        const y = py(level(q, L, d))
        g.beginPath()
        g.moveTo(x - 4, y)
        g.lineTo(x + 4, y)
        g.moveTo(x, y - 4)
        g.lineTo(x, y + 4)
        g.stroke()
      }
  }, [sim, m])

  // BER 曲线（对数纵轴），0–20 dB
  const curve = useMemo(() => {
    const W = 360
    const H = 220
    const yOf = (b: number) => {
      const lg = Math.log10(Math.max(b, 1e-7))
      return ((0 - lg) / 7) * H
    }
    const xOf = (db: number) => (db / 20) * W
    const lines = ORDERS.map((o) => {
      const pts: string[] = []
      for (let db = 0; db <= 20; db += 0.25) {
        const b = theoryBer(o, db)
        pts.push(`${xOf(db).toFixed(1)},${yOf(b).toFixed(1)}`)
        if (b < 1e-7) break // 低于坐标下限就停，不画成一条平线
      }
      return { o, d: 'M' + pts.join(' L') }
    })
    return { W, H, lines, xOf, yOf }
  }, [])

  const measuredY = ber > 0 ? curve.yOf(ber) : null

  return (
    <div className="lab">
      <div className="lab-controls">
        <fieldset>
          <legend className="label">调制阶数</legend>
          <div className="seg">
            {ORDERS.map((o) => (
              <button key={o} type="button" aria-pressed={o === m} onClick={() => setM(o)}>
                {o === 4 ? 'QPSK' : `${o}-QAM`}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="slider">
          <span className="label">
            E<sub>b</sub>/N<sub>0</sub>
          </span>
          <input type="range" min={0} max={20} step={0.5} value={ebn0} onChange={(e) => setEbn0(+e.target.value)} />
          <output className="mono">{ebn0.toFixed(1)} dB</output>
        </label>
        <button type="button" className="ghost" onClick={() => setSeed((s) => s + 1)}>
          换一组随机噪声
        </button>
      </div>

      <div className="lab-grid">
        <figure className="lab-fig">
          <canvas ref={canvas} className="constellation" aria-label={`${m}-QAM 星座图，Eb/N0 ${ebn0} dB`} role="img" />
          <figcaption className="mono">
            星座图 · {N_PLOT.toLocaleString()} 个接收点 · <i className="ok" /> 判对 <i className="bad" /> 判错 · 十字为理想点
          </figcaption>
        </figure>

        <div className="lab-side">
          <table className="readout">
            <thead>
              <tr>
                <th />
                <th>仿真</th>
                <th>理论</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>误比特率 BER</th>
                <td className="mono">{fmt(ber)}</td>
                <td className="mono">{fmt(thBer)}</td>
              </tr>
              <tr>
                <th>误符号率 SER</th>
                <td className="mono">{fmt(ser)}</td>
                <td className="mono">{fmt(thSer)}</td>
              </tr>
              <tr>
                <th>统计样本</th>
                <td className="mono" colSpan={2}>
                  {sim.symbols.toLocaleString()} 符号 · {sim.bitErrors.toLocaleString()} 个错误比特
                </td>
              </tr>
            </tbody>
          </table>
          {sim.bitErrors < 20 && (
            <p className="hint">错误比特少于 20 个，仿真值的统计误差很大。理论 BER 低到 10⁻⁵ 时，需要上百万比特才能测准。</p>
          )}

          <figure className="lab-fig">
            <svg viewBox={`-34 -8 ${curve.W + 46} ${curve.H + 34}`} className="ber" role="img" aria-label="三种调制的理论误比特率曲线与当前仿真点">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
                <g key={k}>
                  <line x1={0} x2={curve.W} y1={(k / 7) * curve.H} y2={(k / 7) * curve.H} className="grid" />
                  <text x={-6} y={(k / 7) * curve.H + 3} textAnchor="end">
                    {k === 0 ? '1' : `1e-${k}`}
                  </text>
                </g>
              ))}
              {[0, 5, 10, 15, 20].map((db) => (
                <g key={db}>
                  <line x1={curve.xOf(db)} x2={curve.xOf(db)} y1={0} y2={curve.H} className="grid" />
                  <text x={curve.xOf(db)} y={curve.H + 14} textAnchor="middle">
                    {db}
                  </text>
                </g>
              ))}
              {curve.lines.map((l) => (
                <path key={l.o} d={l.d} className={l.o === m ? 'curve on' : 'curve'} />
              ))}
              <line x1={curve.xOf(ebn0)} x2={curve.xOf(ebn0)} y1={0} y2={curve.H} className="cursor" />
              {measuredY !== null && measuredY <= curve.H && <circle cx={curve.xOf(ebn0)} cy={measuredY} r={4} className="pt" />}
              <text x={curve.W} y={curve.H + 28} textAnchor="end">
                Eb/N0 (dB)
              </text>
            </svg>
            <figcaption className="mono">理论 BER 曲线（亮线为当前阶数）· 圆点为本次仿真</figcaption>
          </figure>
        </div>
      </div>
    </div>
  )
}
