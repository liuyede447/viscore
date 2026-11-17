/**
 * 荣誉环：一圈证书卡片围成环，缓慢自转。
 * 卡片是服务端渲染的真实 <button>，这里只负责摆位、转动和筛选；没有脚本或要求减少动态时是平铺网格（data-mode="flat"）。
 * 交互：悬停和聚焦时暂停；拖动带惯性；← → 逐张切换；聚焦哪张哪张转到正前方；点击用 <dialog> 看大图。
 * 区块不在视口里时不跑 rAF。
 */
const root = document.querySelector<HTMLElement>('.hr')
if (root) {
  const stage = root.querySelector<HTMLElement>('.hr-stage')!
  const ring = root.querySelector<HTMLElement>('.hr-ring')!
  const cap = root.querySelector<HTMLElement>('.hr-cap')!
  const dlg = root.querySelector<HTMLDialogElement>('.hr-dlg')!
  const cards = [...root.querySelectorAll<HTMLButtonElement>('.hr-card')]
  const filters = [...root.querySelectorAll<HTMLButtonElement>('.hr-filters button')]
  const pauseBtn = root.querySelector<HTMLButtonElement>('.hr-pause')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  let items: HTMLButtonElement[] = []
  let step = 30
  let radius = 600
  let theta = 0
  let vel = 0
  let goal: number | null = null
  let hover = false
  let focused = false
  let paused = false
  let inView = false
  let raf = 0
  let last = 0
  let front: HTMLButtonElement | null = null
  let drag: { x: number; t: number; moved: boolean; lx: number; lt: number } | null = null
  const isRing = () => root.dataset.mode === 'ring'

  function layout() {
    if (!isRing()) {
      cards.forEach((el) => (el.style.transform = el.style.opacity = el.style.filter = ''))
      ring.style.transform = ''
      return
    }
    const n = Math.max(items.length, 1)
    const w = innerWidth < 640 ? innerWidth * 0.6 : Math.min(380, Math.max(220, innerWidth * 0.28))
    step = 360 / n
    // 相邻卡片之间留出 0.12 张卡宽；卡片很少时半径不能小于一张卡
    radius = Math.max((w * 1.12) / (2 * Math.tan(Math.PI / n)), w * 1.1)
    root!.style.setProperty('--hr-w', `${w}px`)
    items.forEach((el, i) => (el.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`))
  }

  function render() {
    if (!isRing()) return
    ring.style.transform = `translateZ(${-radius}px) rotateX(-6deg) rotateY(${theta}deg)`
    let best: HTMLButtonElement | null = null
    let bestA = 999
    items.forEach((el, i) => {
      const rel = ((((i * step + theta) % 360) + 540) % 360) - 180 // -180..180，0 是正前方
      const ab = Math.abs(rel)
      el.style.opacity = String(Math.max(0.18, 1 - ab / 150))
      el.style.filter = ab > 60 ? `brightness(${Math.max(0.45, 1 - (ab - 60) / 160)})` : ''
      if (ab < bestA) {
        bestA = ab
        best = el
      }
    })
    if (best !== front) {
      front?.classList.remove('is-front')
      front = best as HTMLButtonElement | null
      front?.classList.add('is-front')
      describe(front)
    }
  }

  function describe(el: HTMLButtonElement | null) {
    if (!el) return
    cap.querySelector('.hr-t')!.textContent = el.dataset.title ?? ''
    cap.querySelector('.hr-lv')!.textContent = el.dataset.level ?? ''
    cap.querySelector('.hr-d')!.textContent = `${el.dataset.date} · ${el.dataset.prize}`
  }

  function tick(now: number) {
    const dt = Math.min(64, now - last)
    last = now
    if (!drag) {
      if (goal !== null) {
        const d = goal - theta
        theta += d * Math.min(1, dt * 0.012)
        if (Math.abs(d) < 0.05) {
          theta = goal
          goal = null
        }
      } else if (Math.abs(vel) > 0.002) {
        theta += vel * dt // 拖动后的惯性
        vel *= Math.pow(0.94, dt / 16)
      } else if (!paused && !hover && !focused && !dlg.open) {
        theta -= dt * 0.015 // 自转，约 24 秒一圈
      }
    }
    render()
    raf = requestAnimationFrame(tick)
  }
  const run = () => {
    cancelAnimationFrame(raf)
    raf = 0
    if (inView && isRing()) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  function setGroup(g: string) {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === g)))
    cards.forEach((c) => (c.hidden = !(g === 'all' || c.dataset.g === g)))
    items = cards.filter((c) => !c.hidden)
    theta = 0
    vel = 0
    goal = null
    front = null
    cards.forEach((c) => c.classList.remove('is-front'))
    layout()
    render()
  }

  function setMode() {
    root!.dataset.mode = reduce.matches ? 'flat' : 'ring'
    layout()
    render()
    run()
  }

  // 聚焦哪张，哪张转到正前方（走最近的方向）
  const face = (i: number) => {
    const want = -i * step
    goal = theta + ((((want - theta) % 360) + 540) % 360) - 180
  }
  cards.forEach((el) => {
    el.addEventListener('focus', () => {
      // 鼠标点击留下的焦点不算，否则点过一张之后环就不转了
      focused = el.matches(':focus-visible')
      if (isRing() && !drag && focused) face(items.indexOf(el))
    })
    el.addEventListener('blur', () => (focused = false))
    el.addEventListener('click', () => {
      if (drag?.moved) return
      const img = dlg.querySelector('img')!
      img.width = Number(el.dataset.fw)
      img.height = Number(el.dataset.fh)
      img.alt = `${el.dataset.title} ${el.dataset.prize}`
      img.src = el.dataset.full ?? ''
      dlg.querySelector('p')!.textContent = `${el.dataset.date} · ${el.dataset.title} · ${el.dataset.prize}`
      dlg.showModal()
    })
  })
  // 点任何地方都关闭（图片本身也是），Esc 由 <dialog> 自己处理
  dlg.addEventListener('click', () => dlg.close())

  stage.addEventListener('pointerenter', () => (hover = true))
  stage.addEventListener('pointerleave', () => (hover = false))
  stage.addEventListener('pointerdown', (e) => {
    if (!isRing() || e.button !== 0) return
    drag = { x: e.clientX, t: theta, moved: false, lx: e.clientX, lt: performance.now() }
    vel = 0
    goal = null
  })
  addEventListener('pointermove', (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x
    if (Math.abs(dx) > 4) {
      drag.moved = true
      root.classList.add('is-dragging') // 拖动时不选中文字
    }
    theta = drag.t + dx * 0.25
    const now = performance.now()
    vel = ((e.clientX - drag.lx) * 0.25) / Math.max(1, now - drag.lt)
    drag.lx = e.clientX
    drag.lt = now
  })
  const drop = () => {
    // 按住不动再松手，不应该甩出去
    if (drag && performance.now() - drag.lt > 80) vel = 0
    root.classList.remove('is-dragging')
    // 等 click 事件先过去，再清掉拖动状态（拖动结束时的 click 不应打开大图）
    setTimeout(() => (drag = null), 0)
  }
  addEventListener('pointerup', drop)
  addEventListener('pointercancel', drop)

  root.addEventListener('keydown', (e) => {
    if (!isRing() || dlg.open || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    vel = 0
    const n = items.length
    const cur = Math.round(-(goal ?? theta) / step)
    const next = (((cur + (e.key === 'ArrowLeft' ? -1 : 1)) % n) + n) % n
    // 焦点在卡片上时跟着走，回车打开的就是正前方那张
    if (document.activeElement instanceof HTMLElement && document.activeElement.classList.contains('hr-card')) {
      items[next].focus({ preventScroll: true })
      focused = true
    }
    face(next)
  })
  pauseBtn.addEventListener('click', () => {
    paused = !paused
    pauseBtn.setAttribute('aria-pressed', String(paused))
    pauseBtn.textContent = (paused ? pauseBtn.dataset.resume : pauseBtn.dataset.pause) ?? ''
  })

  filters.forEach((b) => b.addEventListener('click', () => setGroup(b.dataset.g ?? 'eng')))
  addEventListener('resize', () => {
    layout()
    render()
  })
  reduce.addEventListener('change', setMode)
  new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting
      run()
    },
    { rootMargin: '120px 0px' },
  ).observe(root)

  setGroup('eng')
  setMode()
}
