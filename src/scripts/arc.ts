// 弧波画廊：鼓面旋转由页面滚动驱动。
// 退化为竖排（data-mode="flat"）：开启"减少动态效果"或浏览器不支持 3D 变换。
const arc = document.querySelector<HTMLElement>('.arc')
const drum = arc?.querySelector<HTMLElement>('.arc-drum')
const stage = arc?.querySelector<HTMLElement>('.arc-stage')
const panels = drum ? [...drum.querySelectorAll<HTMLElement>(':scope > .ap')] : []
const bar = arc?.querySelector<HTMLElement>('.arc-bar i')
const count = arc?.querySelector<HTMLElement>('.arc-count')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const pad = (n: number) => String(n).padStart(2, '0')

const geo = { step: 24, R: 1200, push: 0, w: 420, h: 540, persp: 1000 }
let hold = false // 悬停或聚焦时暂停微漂移
let drift = 0
let lastScroll = 0
let raf = 0

function measure() {
  if (!arc || !stage) return
  const narrow = innerWidth < 720
  // 竖版卡片，约 3:4；一屏里能看到五张左右
  geo.h = Math.max(360, Math.min(narrow ? 540 : 600, stage.clientHeight - 28))
  geo.w = narrow ? Math.round(innerWidth * 0.72) : Math.round(Math.min(400, innerWidth * 0.27, geo.h * 0.76))
  geo.step = narrow ? 30 : 19
  geo.persp = narrow ? 700 : 1000
  const gap = narrow ? 16 : 22
  // 相邻卡片之间的弦长 = 卡宽 + 间距
  geo.R = (geo.w + gap) / (2 * Math.sin((geo.step * Math.PI) / 360))
  // 鼓面中心往观众方向推，使相机位于鼓内：正前方卡片只比屏幕平面稍远（缩放约 0.88），
  // 文字接近原尺寸、不发虚；两侧卡片向观众弯过来
  geo.push = geo.R - (narrow ? 90 : 140)
  arc.style.setProperty('--arc-w', `${geo.w}px`)
  arc.style.setProperty('--arc-h', `${geo.h}px`)
  arc.style.setProperty('--arc-persp', `${geo.persp}px`)
  panels.forEach((p, i) => {
    p.style.transform = `rotateY(${-i * geo.step}deg) translateZ(${-geo.R}px)`
  })
  // 内容放不下就收起第二条工作描述，绝不在卡片里出现滚动条
  // 逐级收紧：先收起第二条工作描述，再压缩摘要和英文副标题
  panels.forEach((p) => {
    p.classList.remove('tight', 'tighter')
    const inner = p.firstElementChild as HTMLElement | null
    const over = () => !!inner && inner.scrollHeight > inner.clientHeight + 1
    if (over()) p.classList.add('tight')
    if (over()) p.classList.add('tighter')
  })
  // 每张卡占 40vh 的滚动距离
  arc.style.height = `${innerHeight + (panels.length - 1) * innerHeight * 0.4}px`
}

function progress() {
  if (!arc) return 0
  const r = arc.getBoundingClientRect()
  return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
}

function render() {
  raf = 0
  if (!arc || !drum || arc.dataset.mode !== 'arc') return
  const p = progress()
  const pos = p * (panels.length - 1) // 0 … n-1，当前正对的卡片序号（连续值）
  const nearest = Math.round(pos)
  // 节点附近吸附：离整数位置很近时直接对正，保证正前方卡片 rotateY(0)、文字清晰
  const settled = Math.abs(pos - nearest) < 0.08 ? nearest : pos
  const theta = settled * geo.step + drift
  drum.style.transform = `translateZ(${geo.push}px) rotateY(${theta}deg)`
  panels.forEach((el, i) => {
    const rel = -i * geo.step + theta
    const a = Math.abs(rel)
    const hidden = a > 66
    el.style.visibility = hidden ? 'hidden' : 'visible'
    // 两侧卡片离观众更近、看起来更大，提早淡出，让正前方那张始终是视觉中心
    el.style.opacity = String(Math.max(0, 1 - Math.max(0, a - 6) / 64))
    el.classList.toggle('is-front', a < geo.step / 2)
    el.inert = hidden
  })
  if (bar) bar.style.transform = `scaleX(${p})`
  if (count) count.textContent = `${pad(nearest)} / ${pad(panels.length - 1)}`
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(render)
}

// 很轻的"缓缓转动"：只在静止时出现，滚动、悬停或聚焦时停下
function idle(t: number) {
  if (arc?.dataset.mode === 'arc') {
    const still = performance.now() - lastScroll > 1200
    const target = still && !hold ? Math.sin(t / 2600) * 1.2 : 0
    drift += (target - drift) * 0.04
    if (Math.abs(target - drift) > 0.001 || Math.abs(drift) > 0.001) render()
  }
  requestAnimationFrame(idle)
}

function layout() {
  if (!arc || !drum) return
  const can3d = CSS.supports('transform-style', 'preserve-3d')
  if (reduce.matches || !can3d) {
    arc.dataset.mode = 'flat'
    arc.style.height = ''
    drum.style.transform = ''
    panels.forEach((p) => {
      p.style.transform = ''
      p.style.visibility = ''
      p.style.opacity = ''
      p.inert = false
      p.classList.remove('tight', 'tighter', 'is-front')
    })
    return
  }
  arc.dataset.mode = 'arc'
  measure()
  render()
}

// 键盘：Tab 到某张卡片时，把页面滚到让它正对观众的位置
function onFocus(ev: FocusEvent) {
  if (!arc || arc.dataset.mode !== 'arc') return
  hold = true
  const li = (ev.target as HTMLElement).closest('.arc-drum > .ap') as HTMLElement | null
  if (!li) return
  const i = panels.indexOf(li)
  const top = arc.getBoundingClientRect().top + scrollY
  const p = panels.length > 1 ? i / (panels.length - 1) : 0
  scrollTo({ top: top + p * (arc.offsetHeight - innerHeight), behavior: 'instant' as ScrollBehavior })
  if (stage) stage.scrollLeft = 0
  render()
}

if (arc && drum && panels.length) {
  addEventListener(
    'scroll',
    () => {
      lastScroll = performance.now()
      schedule()
    },
    { passive: true },
  )
  addEventListener('resize', layout)
  reduce.addEventListener('change', layout)
  arc.addEventListener('focusin', onFocus)
  arc.addEventListener('focusout', () => (hold = false))
  arc.addEventListener('pointerenter', () => (hold = true))
  arc.addEventListener('pointerleave', () => (hold = false))
  layout()
  // 字体换上后卡片高度会变，重新判断收紧级别
  document.fonts?.ready.then(layout)
  requestAnimationFrame(idle)
}
