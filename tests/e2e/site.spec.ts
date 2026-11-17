import { expect, test, type Page } from '@playwright/test'

const SLUGS = [
  'jetson-industrial',
  'dual-rover',
  'aim-k230',
  'steel-ball-2026',
  'ros-shooter',
  'qpc-yolo26',
  'orbitfiles',
  'cumcm-2026-b',
  'student-risk',
  'openhomeguard',
  'knowflow',
  'deskdock',
  'sentry',
  'novel-lora',
  'tinylens',
  'o2o-audit',
  'clip-tta',
]
const ZH_ROUTES = ['/', '/works', ...SLUGS.map((s) => `/works/${s}`), '/resume', '/research', '/about']
const EN_ROUTES = ZH_ROUTES.map((r) => (r === '/' ? '/en/' : `/en${r}`))
const ROUTES = [...ZH_ROUTES, ...EN_ROUTES]
const HAN = /[一-鿿]/
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

for (const path of ROUTES) {
  test(`${path} loads without errors or overflow`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    const failed: string[] = []
    page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`))

    const res = await page.goto(path, { waitUntil: 'networkidle' })
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1').first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    expect(failed).toEqual([])
    expect(errors).toEqual([])
  })
}

test('home: avatar becomes ready or falls back to the poster', async ({ page }) => {
  await page.goto('/')
  const avatar = page.locator('.avatar').first()
  await expect(avatar).toBeVisible()
  await expect
    .poll(async () => (await avatar.getAttribute('data-ready')) === 'true' || (await avatar.getAttribute('data-tier')) === 'poster', {
      timeout: 45_000,
    })
    .toBe(true)
})

test('no private details, local paths or owner notes on any page', async ({ page }) => {
  await page.goto('/about')
  const honors = page.locator('#tl')
  await expect(honors).toContainText('四川省三等奖')
  await expect(honors).toContainText('西部区域赛三等奖')
  await expect(honors).toContainText('全国总决赛优秀奖')
  await expect(honors).toContainText('NCRE 三级（Linux 应用与开发技术）')
  for (const path of ROUTES) {
    await page.goto(path)
    const content = (await page.locator('body').textContent()) ?? ''
    expect(content, path).not.toMatch(/900\+|国家二等奖|\b1[3-9]\d{9}\b|[A-Z]:\\|192\.168\.\d+\.\d+|⚠/)
    // SM4 已从黑名单移除：2026-11-16 在 OpenHomeGuard 后端网关源码里核实了 SM4-CBC + HMAC-SM3
    expect(content, path).not.toMatch(/112\.5|118\.4|拦截 ?8 次|v1–v14|十四轮|ESP32-S3|FreeRTOS|13\/13/)
    // 按改版要求删掉的数字
    expect(content, path).not.toMatch(/5,267|9,400|90 \/ 18 \/ 18|981 个|0\.6 \/ 0\.4/)
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
  }
})

test('each language shows only its own text', async ({ page }) => {
  for (const path of ZH_ROUTES) {
    await page.goto(path)
    // 中文页：标题旁不再并列英文小字
    await expect(page.locator('main .h-en, main [lang="en"]'), path).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  }
  for (const path of EN_ROUTES) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    const text = (await page.locator('body').innerText()) ?? ''
    expect(text.match(HAN)?.[0], path).toBeUndefined()
    for (const attr of ['alt', 'aria-label', 'title']) {
      const values = await page.locator(`[${attr}]`).evaluateAll((els, a) => els.map((el) => el.getAttribute(a) ?? ''), attr)
      expect(values.filter((v) => /[一-鿿]/.test(v)), `${path} ${attr}`).toEqual([])
    }
  }
})

test('language switch stays on the same page and is remembered', async ({ page }) => {
  await page.goto('/works/dual-rover')
  await expect(page.locator('.lang a[aria-current]')).toHaveText('CN')
  await page.locator('.lang a[data-lang="en"]').click()
  await expect(page).toHaveURL(/\/en\/works\/dual-rover\/?$/)
  await expect(page.locator('h1')).toHaveText('Dual-Rover Cooperative Vision Cruise')
  await expect(page.locator('.lang a[aria-current]')).toHaveText('EN')
  await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveAttribute('href', /\/works\/dual-rover\/?$/)
  // 刷新后仍是英文；回到根路径也去英文首页
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.goto('/')
  await expect(page).toHaveURL(/\/en\/$/)
  // 站内链接留在英文版
  await page.locator('.hero-cta a').first().click()
  await expect(page).toHaveURL(/\/en\/works\/?$/)
  // 切回中文：查询串和锚点一起带过去
  await page.goto('/en/works?c=ai-apps#more-h')
  await page.locator('.lang a[data-lang="zh"]').click()
  await expect(page).toHaveURL(/\/works\/?\?c=ai-apps#more-h$/)
  await expect(page.locator('h1')).toHaveText('作品')
  await page.goto('/')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  // 键盘可操作
  await page.locator('.lang a[data-lang="en"]').focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/en\/$/)
})

test('home category link opens the matching filter; back restores it', async ({ page, isMobile }) => {
  await page.goto('/')
  // 方向列表只在宽屏显示；窄屏直接走同一个地址
  if (isMobile) await page.goto('/works?c=robotics-embedded')
  else await page.locator('.hero-facts a[href="/works?c=robotics-embedded"]').click()
  await expect(page).toHaveURL(/\/works\/?\?c=robotics-embedded$/)
  await expect(page.getByRole('button', { name: /机器人与嵌入式/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#more-list a[href="/works/openhomeguard"]')).toBeVisible()
  await expect(page.locator('#feat-list a[href="/works/jetson-industrial"]')).toBeHidden()
  // 进详情页再返回：筛选还在
  await page.locator('#more-list a[href="/works/openhomeguard"]').click()
  await expect(page).toHaveURL(/\/works\/openhomeguard\/?$/)
  await page.goBack()
  await expect(page.getByRole('button', { name: /机器人与嵌入式/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#feat-list a[href="/works/jetson-industrial"]')).toBeHidden()
  await page.getByRole('button', { name: /全部/ }).click()
  await expect(page.locator('#work-summary')).toHaveText('显示 17 个项目')
})

test('works page: six featured cards on top, compact cards below, two projects in the first screen', async ({ page, isMobile }) => {
  await page.goto('/works')
  await expect(page.locator('#feat-list > li')).toHaveCount(6)
  await expect(page.locator('#more-list > li')).toHaveCount(10)
  // 两届电赛的 K230 项目合成一张，链接两个详情页
  const k230 = page.locator('#feat-list .fc-group')
  await expect(k230.locator('.fc-links a')).toHaveCount(2)
  await expect(k230.locator('a[href="/works/aim-k230"]').last()).toBeVisible()
  await expect(k230.locator('a[href="/works/steel-ball-2026"]')).toBeVisible()
  await expect(page.getByRole('button', { name: /^(全部|视觉与边缘 AI|机器人与嵌入式|AI 应用|建模与研究)/ })).toHaveCount(5)
  await expect(page.locator('.back-home')).toHaveCount(0)
  if (!isMobile) {
    await page.setViewportSize({ width: 1366, height: 768 })
    const tops = await page.locator('#feat-list > li .fc-cover').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
    expect(tops.filter((y) => y < 768 - 120).length).toBeGreaterThanOrEqual(2)
  }
})

test('project pages follow the interview layout', async ({ page }) => {
  for (const slug of SLUGS) {
    await page.goto(`/works/${slug}`)
    await expect(page.locator('.w-sub'), slug).not.toBeEmpty()
    await expect(page.locator('.w-role'), slug).not.toBeEmpty()
    // 概览表格和英文摘要都不再出现；每节只出现一次
    await expect(page.locator('.overview, .w-facts, .w-sum-en')).toHaveCount(0)
    const h2 = await page.locator('.w-main > .prose h2').allTextContents()
    expect(h2, slug).toContain('项目背景')
    expect(h2, slug).toContain('我负责的工作')
    expect(h2, slug).toContain('结果')
    expect(new Set(h2).size, slug).toBe(h2.length)
    // 技术记录默认折叠
    const tech = page.locator('details.tech')
    if (await tech.count()) await expect(tech).not.toHaveAttribute('open', '')
  }
  // 数据流渲染成一行横向流程
  await page.goto('/works/jetson-industrial')
  await expect(page.locator('.flow-row .flow i').first()).toHaveText('海康工业相机')
  expect(await page.locator('.flow-row .flow i').count()).toBe(6)
  // 首屏能看到主视觉
  const box = await page.locator('.w-banner').boundingBox()
  expect(box!.y).toBeLessThan(page.viewportSize()!.height)
  // 展开技术记录
  await page.locator('details.tech summary').click()
  await expect(page.locator('details.tech')).toContainText('8400')
})

test('old #work= links land on the project page, never on a blank one', async ({ page }) => {
  await page.goto('/#work=aim-k230')
  await expect(page).toHaveURL(/\/works\/aim-k230\/?$/)
  await expect(page.locator('h1')).toHaveText('简易瞄准装置')
  await page.goto('/en/works#work=dual-rover')
  await expect(page).toHaveURL(/\/en\/works\/dual-rover\/?$/)
  await page.goto('/works#work=does-not-exist')
  await expect(page).toHaveURL(/\/works\/?$/)
  await expect(page.locator('h1')).toHaveText('作品')
  await expect(page.locator('dialog.pm')).toHaveCount(0)
})

test('about shows the web-safe portrait and links to the resume page', async ({ page }) => {
  await page.goto('/about')
  const portrait = page.getByRole('img', { name: '刘烨德证件照' })
  await expect(portrait).toBeVisible()
  expect(await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('link', { name: /简历 · 预览与下载/ }).click()
  await expect(page).toHaveURL(/\/resume\/?$/)
})

test('resume: each version previews, opens and downloads a real PDF', async ({ page, request }) => {
  await page.goto('/resume')
  const tabs = page.locator('.rs-tabs button')
  await expect(tabs).toHaveCount(3)
  for (let i = 0; i < 3; i++) {
    await tabs.nth(i).click()
    const panel = page.locator('.rs:not([hidden])')
    await expect(panel).toHaveCount(1)
    const img = panel.locator('.rs-paper img')
    await expect(img).toBeVisible()
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
    const dl = panel.locator('[data-act="download"]')
    expect(await dl.getAttribute('download')).toMatch(/\.pdf$/)
    const href = await dl.getAttribute('href')
    expect(await panel.locator('[data-act="open"]').getAttribute('href')).toBe(href)
    const res = await request.get(href!)
    expect(res.ok()).toBe(true)
    expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-')
    await expect(panel.locator('.rs-note')).toHaveCount(0)
  }
  await page.goto('/resume?v=ai-app')
  await expect(page.locator('.rs:not([hidden]) h2')).toHaveText('AI 应用')
  // 英文页：说明是英文，PDF 注明是中文
  await page.goto('/en/resume')
  await expect(page.locator('.rs:not([hidden]) .rs-note')).toHaveText('PDF in Chinese')
  await expect(page.locator('.rs:not([hidden]) [data-act="download"]')).toContainText('Download PDF')
})

test('home hero links to every page and the nav leads back home', async ({ page, isMobile }) => {
  await page.goto('/')
  for (const href of ['/works', '/research', '/about', '/resume']) await expect(page.locator(`.hero-cta a[href="${href}"]`)).toBeVisible()
  await page.locator('.hero-cta a[href="/research"]').click()
  await expect(page).toHaveURL(/\/research\/?$/)
  await page.locator('.back-home').click()
  await expect(page).toHaveURL(/\/$/)
  if (!isMobile) await expect(page.locator('.nav-desk a[href="/"]')).toHaveAttribute('aria-current', 'page')
})

test('honors ring: engineering cards by default, dialog, filter to all', async ({ page }) => {
  await page.goto('/about')
  const hr = page.locator('.hr')
  await hr.scrollIntoViewIfNeeded()
  await expect(hr).toHaveAttribute('data-mode', 'ring')
  await expect(hr.locator('.hr-card:not([hidden])')).toHaveCount(8)
  await expect(hr.locator('.hr-card[data-g="other"]:not([hidden])')).toHaveCount(0)
  await expect(hr.locator('.hr-card.is-front')).toHaveCount(1)
  await expect(hr.locator('.hr-t')).not.toBeEmpty()
  // 聚焦的那张转到正前方，回车打开大图
  const card = hr.locator('.hr-card:not([hidden])').nth(3)
  await card.focus()
  await expect(card).toHaveClass(/is-front/)
  // 方向键：环和焦点一起走
  await page.keyboard.press('ArrowRight')
  await expect(hr.locator('.hr-card:not([hidden])').nth(4)).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(card).toBeFocused()
  await page.keyboard.press('Enter')
  const dlg = hr.locator('.hr-dlg')
  await expect(dlg).toHaveAttribute('open', '')
  const big = dlg.locator('img')
  await expect(big).toHaveAttribute('alt', /中国机器人及人工智能大赛.*全国总决赛优秀奖/)
  await expect.poll(() => big.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(dlg).not.toHaveAttribute('open', '')
  await hr.getByRole('button', { name: /全部/ }).click()
  await expect(hr.locator('.hr-card:not([hidden])')).toHaveCount(12)
  // 暂停按钮
  const pause = hr.locator('.hr-pause')
  await pause.click()
  await expect(pause).toHaveAttribute('aria-pressed', 'true')
  await expect(pause).toHaveText('继续转动')
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  // 英文页：赛事名和奖项用英文
  await page.goto('/en/about')
  await expect(page.locator('.hr .hr-card').first()).toHaveAttribute('aria-label', /Second Prize/)
})

test('honors ring: reduced motion shows a flat grid', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/about')
  const hr = page.locator('.hr')
  await expect(hr).toHaveAttribute('data-mode', 'flat')
  await expect(hr.locator('.hr-ring')).toHaveCSS('display', 'grid')
  await expect(hr.locator('.hr-card:not([hidden])')).toHaveCount(8)
  await expect(hr.locator('.hr-card:not([hidden]) .hr-tile').first()).toBeVisible()
  await ctx.close()
})

test('project pages with photos: every image loads, zooms, and nothing overflows', async ({ page }) => {
  for (const slug of ['aim-k230', 'steel-ball-2026', 'ros-shooter', 'dual-rover', 'openhomeguard', 'jetson-industrial', 'deskdock', 'knowflow', 'novel-lora', 'student-risk']) {
    await page.goto(`/works/${slug}`)
    const imgs = page.locator('.w-banner, .shot img')
    expect(await imgs.count(), slug).toBeGreaterThan(0)
    for (const img of await imgs.all()) {
      await img.scrollIntoViewIfNeeded()
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth), { message: slug }).toBeGreaterThan(0)
      expect((await img.getAttribute('alt'))?.length, slug).toBeGreaterThan(0)
    }
    expect(await overflow(page), slug).toBeLessThanOrEqual(0)
  }
  // 点图放大，Esc 关闭
  await page.goto('/works/dual-rover')
  const shot = page.locator('.shot .zoomable').first()
  await shot.scrollIntoViewIfNeeded()
  await shot.click()
  const dlg = page.locator('dialog.zoom')
  await expect(dlg).toHaveAttribute('open', '')
  await expect.poll(() => dlg.locator('img').evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(dlg).not.toHaveAttribute('open', '')
  // 图片在复盘之后、技术记录之前
  await page.goto('/works/aim-k230')
  const order = await page.locator('.w-main').evaluate((el) => [...el.children].map((c) => c.className.split(' ')[0]))
  expect(order).toEqual(['prose', 'process', 'tech'])
})

test('removed sections stay removed; English 404 falls back in the browser', async ({ page, request }) => {
  for (const path of ['/garden', '/lab', '/lab/qam']) expect((await request.get(path)).status(), path).toBe(404)
  await page.goto('/')
  await expect(page.locator('a[href^="/garden"], a[href^="/lab"]')).toHaveCount(0)
  await page.goto('/en/no-such-page')
  await expect(page.locator('h1')).toHaveText('No signal here')
  await expect(page.locator('.lost a')).toHaveAttribute('href', '/en/')
  const sitemap = await (await request.get('/sitemap-0.xml')).text()
  expect(sitemap).toContain('/en/works/dual-rover/')
  expect(sitemap).toContain('hreflang="en"')
  expect(sitemap).not.toContain('/404')
})

test('mobile: menu and language switch fit side by side', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  await expect(page.locator('.lang')).toBeVisible()
  await expect(page.locator('.nav-mob summary')).toBeVisible()
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  await page.locator('.nav-mob summary').click()
  await page.locator('.nav-mob a[href="/about"]').click()
  await expect(page).toHaveURL(/\/about\/?$/)
  await page.goto('/en/')
  expect(await overflow(page)).toBeLessThanOrEqual(0)
})

test('home arc: drum turns with scroll and no card clips its content', async ({ page }) => {
  for (const path of ['/', '/en/']) {
    for (const [w, h] of [[1366, 768], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h })
      await page.goto(path)
      const arc = page.locator('.arc')
      await expect(arc).toHaveAttribute('data-mode', 'arc')
      const clipped = await page.$$eval('.arc-drum > .ap > .ap-inner', (els) =>
        els.filter((el) => el.scrollHeight > el.clientHeight + 1).map((el) => el.querySelector('.ap-title')?.textContent),
      )
      expect(clipped, `clipped at ${path} ${w}x${h}`).toEqual([])
      const intro = path === '/' ? '我做什么' : 'What I build'
      const front = () => page.locator('.arc-drum > .ap.is-front .ap-title').first().textContent()
      await arc.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY))
      await expect.poll(front).toBe(intro)
      await arc.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY + ((el as HTMLElement).offsetHeight - innerHeight) / 2))
      await expect.poll(front).not.toBe(intro)
      expect(await overflow(page)).toBeLessThanOrEqual(0)
    }
  }
})

test('home arc: reduced motion falls back to a flat list with working links', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  await expect(page.locator('.arc')).toHaveAttribute('data-mode', 'flat')
  const hrefs = await page.$$eval('.arc-drum a.ap-inner', (as) => as.map((a) => a.getAttribute('href')))
  expect(hrefs.length).toBeGreaterThan(5)
  for (const href of hrefs) {
    const r = await page.request.get(href!)
    expect(r.status(), href!).toBe(200)
  }
  await ctx.close()
})
