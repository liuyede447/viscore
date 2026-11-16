// 首页横向画廊：纵向滚动 1:1 转成横向平移。
// 退回竖排（data-mode="v"）的情况：窄屏、开启"减少动态效果"、或者卡片在当前视口高度里放不下。
const gallery = document.querySelector<HTMLElement>('.gallery')
const track = gallery?.querySelector<HTMLElement>('.g-track')
const viewport = gallery?.querySelector<HTMLElement>('.g-viewport')
const bar = gallery?.querySelector<HTMLElement>('.g-bar i')
const count = gallery?.querySelector<HTMLElement>('.g-count')
const mq = matchMedia('(min-width: 961px) and (prefers-reduced-motion: no-preference)')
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

function vertical() {
  if (!gallery || !track) return
  gallery.dataset.mode = 'v'
  gallery.style.height = ''
  track.style.transform = ''
}

function layout() {
  if (!gallery || !track || !viewport) return
  if (!mq.matches) return vertical()
  gallery.dataset.mode = 'h'
  track.style.transform = ''
  // 按实际高度判断：任何一张卡片比可用高度高，就不用横排，避免卡片内部出现滚动条
  const tallest = Math.max(...[...track.children].map((li) => (li as HTMLElement).scrollHeight))
  if (tallest > viewport.clientHeight + 1) return vertical()
  range = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
  gallery.style.height = `${innerHeight + range}px`
  tick()
}

// 键盘用户 Tab 到屏幕外的卡片：把页面滚到对应进度，而不是让被裁剪的容器自己横移
function onFocus(ev: FocusEvent) {
  if (!gallery || !track || !viewport || gallery.dataset.mode !== 'h') return
  const li = (ev.target as HTMLElement).closest('.g-track > li') as HTMLElement | null
  if (!li) return
  viewport.scrollLeft = 0
  const p = range > 0 ? Math.min(1, li.offsetLeft / range) : 0
  const top = gallery.getBoundingClientRect().top + scrollY
  scrollTo({ top: top + p * (gallery.offsetHeight - innerHeight), behavior: 'instant' as ScrollBehavior })
  tick()
}

if (gallery && track) {
  addEventListener('scroll', tick, { passive: true })
  addEventListener('resize', layout)
  mq.addEventListener('change', layout)
  gallery.addEventListener('focusin', onFocus)
  new ResizeObserver(layout).observe(track)
  layout()
}
