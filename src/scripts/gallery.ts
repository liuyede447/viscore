// 首页横向画廊：纵向滚动 1:1 转成横向平移。
// 窄屏、矮屏或开启"减少动态效果"时退回竖排（data-mode="v"）。
const gallery = document.querySelector<HTMLElement>('.gallery')
const track = gallery?.querySelector<HTMLElement>('.g-track')
const viewport = gallery?.querySelector<HTMLElement>('.g-viewport')
const bar = gallery?.querySelector<HTMLElement>('.g-bar i')
const count = gallery?.querySelector<HTMLElement>('.g-count')
const mq = matchMedia('(min-width: 961px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)')
let range = 0

const pad = (n: number) => String(n).padStart(2, '0')

function tick() {
  if (!gallery || !track || gallery.dataset.mode !== 'h') return
  const r = gallery.getBoundingClientRect()
  const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
  track.style.transform = `translate3d(${-p * range}px, 0, 0)`
  if (bar) bar.style.transform = `scaleX(${p})`
  const n = track.children.length - 1
  if (count) count.textContent = `${pad(Math.min(n, Math.round(p * (n - 1)) + 1))} / ${pad(n)}`
}

function layout() {
  if (!gallery || !track || !viewport) return
  const on = mq.matches
  gallery.dataset.mode = on ? 'h' : 'v'
  if (!on) {
    gallery.style.height = ''
    track.style.transform = ''
    return
  }
  track.style.transform = ''
  range = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
  gallery.style.height = `${innerHeight + range}px`
  tick()
}

if (gallery && track) {
  addEventListener('scroll', tick, { passive: true })
  addEventListener('resize', layout)
  mq.addEventListener('change', layout)
  new ResizeObserver(layout).observe(track)
  layout()
}
