import { useMemo, useRef, useState } from 'react'
import { letterbox, toModel, toSource, toSourceNoPad, toSourceWrongOrder } from '@/lib/letterbox'
import './lab.css'

const PRESETS = [
  { label: '1440×1080（海康工业相机）', w: 1440, h: 1080 },
  { label: '1920×1080', w: 1920, h: 1080 },
  { label: '1280×720', w: 1280, h: 720 },
  { label: '640×480', w: 640, h: 480 },
]
const IN = 640
type Mode = 'right' | 'nopad' | 'order'

export default function LetterboxLab() {
  const [src, setSrc] = useState(PRESETS[0])
  const [mode, setMode] = useState<Mode>('right')
  // 目标在原图中的中心与尺寸（原图像素）
  const [box, setBox] = useState({ x: 980, y: 380, w: 220, h: 260 })
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const lb = useMemo(() => letterbox(src.w, src.h, IN, IN), [src])

  // 模型看到的框（模型坐标）
  const mTL = toModel(lb, box.x - box.w / 2, box.y - box.h / 2)
  const mBR = toModel(lb, box.x + box.w / 2, box.y + box.h / 2)
  const back = mode === 'right' ? toSource : mode === 'nopad' ? toSourceNoPad : toSourceWrongOrder
  const rTL = back(lb, mTL.x, mTL.y)
  const rBR = back(lb, mBR.x, mBR.y)
  const err = Math.hypot((rTL.x + rBR.x) / 2 - box.x, (rTL.y + rBR.y) / 2 - box.y)

  // 原图视图缩放到 480 宽
  const VW = 480
  const k = VW / src.w
  const VH = src.h * k

  const onDown = (e: React.PointerEvent<SVGRectElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const p = svg.createSVGPoint()
    p.x = e.clientX
    p.y = e.clientY
    const loc = p.matrixTransform(svg.getScreenCTM()!.inverse())
    drag.current = { dx: loc.x / k - box.x, dy: loc.y / k - box.y }
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const svg = svgRef.current
    if (!svg || !drag.current) return
    const p = svg.createSVGPoint()
    p.x = e.clientX
    p.y = e.clientY
    const loc = p.matrixTransform(svg.getScreenCTM()!.inverse())
    const x = Math.max(box.w / 2, Math.min(src.w - box.w / 2, loc.x / k - drag.current.dx))
    const y = Math.max(box.h / 2, Math.min(src.h - box.h / 2, loc.y / k - drag.current.dy))
    setBox((b) => ({ ...b, x, y }))
  }
  const nudge = (dx: number, dy: number) =>
    setBox((b) => ({
      ...b,
      x: Math.max(b.w / 2, Math.min(src.w - b.w / 2, b.x + dx)),
      y: Math.max(b.h / 2, Math.min(src.h - b.h / 2, b.y + dy)),
    }))

  return (
    <div className="lab">
      <div className="lab-controls">
        <label className="select">
          <span className="label">相机分辨率</span>
          <select
            value={src.label}
            onChange={(e) => {
              const p = PRESETS.find((x) => x.label === e.target.value)!
              setSrc(p)
              setBox({ x: p.w * 0.66, y: p.h * 0.35, w: p.w * 0.15, h: p.h * 0.24 })
            }}
          >
            {PRESETS.map((p) => (
              <option key={p.label}>{p.label}</option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend className="label">反算写法</legend>
          <div className="seg">
            <button type="button" aria-pressed={mode === 'right'} onClick={() => setMode('right')}>
              正确：先减 pad 再除 s
            </button>
            <button type="button" aria-pressed={mode === 'nopad'} onClick={() => setMode('nopad')}>
              漏减 padding
            </button>
            <button type="button" aria-pressed={mode === 'order'} onClick={() => setMode('order')}>
              先除 s 再减 pad
            </button>
          </div>
        </fieldset>
      </div>

      <div className="lab-grid lb">
        <figure className="lab-fig">
          <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="lb-src">
            <rect width={VW} height={VH} className="frame" />
            <rect
              x={(box.x - box.w / 2) * k}
              y={(box.y - box.h / 2) * k}
              width={box.w * k}
              height={box.h * k}
              className="truth"
              tabIndex={0}
              role="slider"
              aria-label="目标框，可拖动，方向键移动"
              aria-valuetext={`中心 ${Math.round(box.x)}, ${Math.round(box.y)}`}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onKeyDown={(e) => {
                const s = e.shiftKey ? 40 : 10
                if (e.key === 'ArrowLeft') nudge(-s, 0)
                else if (e.key === 'ArrowRight') nudge(s, 0)
                else if (e.key === 'ArrowUp') nudge(0, -s)
                else if (e.key === 'ArrowDown') nudge(0, s)
                else return
                e.preventDefault()
              }}
            />
            <rect
              x={rTL.x * k}
              y={rTL.y * k}
              width={(rBR.x - rTL.x) * k}
              height={(rBR.y - rTL.y) * k}
              className={mode === 'right' ? 'remap ok' : 'remap bad'}
            />
          </svg>
          <figcaption className="mono">
            原图 {src.w}×{src.h} · 实线为真实目标（可拖动）· 虚线为反算结果
          </figcaption>
        </figure>

        <figure className="lab-fig">
          <svg viewBox={`0 0 ${IN} ${IN}`} className="lb-model">
            <rect width={IN} height={IN} className="pad" />
            <rect x={lb.padX} y={lb.padY} width={lb.resizedW} height={lb.resizedH} className="frame" />
            <rect x={mTL.x} y={mTL.y} width={mBR.x - mTL.x} height={mBR.y - mTL.y} className="truth" />
          </svg>
          <figcaption className="mono">模型输入 640×640 · 灰色为补边（填充值 114）</figcaption>
        </figure>
      </div>

      <table className="readout lb-read">
        <tbody>
          <tr>
            <th>缩放比 s</th>
            <td className="mono">{lb.scale.toFixed(4)}</td>
            <th>缩放后</th>
            <td className="mono">
              {lb.resizedW}×{lb.resizedH}
            </td>
          </tr>
          <tr>
            <th>
              pad<sub>x</sub> / pad<sub>y</sub>
            </th>
            <td className="mono">
              {lb.padX} / {lb.padY}
            </td>
            <th>反算中心误差</th>
            <td className={`mono ${err > 0.5 ? 'warn' : ''}`}>{err.toFixed(1)} px</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
