import { expect, test } from '@playwright/test'

const ROUTES = [
  '/',
  '/works',
  '/works/jetson-industrial',
  '/works/qpc-yolo26',
  '/works/dual-rover',
  '/works/ros-shooter',
  '/works/aim-k230',
  '/works/steel-ball-2026',
  '/works/openhomeguard',
  '/works/cumcm-2026-b',
  '/works/student-risk',
  '/works/clip-tta',
  '/works/novel-lora',
  '/works/deskdock',
  '/works/sentry',
  '/works/knowflow',
  '/works/orbitfiles',
  '/works/tinylens',
  '/works/o2o-audit',
  '/resume',
  '/research',
  '/garden',
  '/garden/letterbox-coordinate-remap',
  '/lab',
  '/lab/qam',
  '/lab/letterbox',
  '/about',
]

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
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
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

test('public honors are present without conflicting awards or private details', async ({ page }) => {
  await page.goto('/about')
  const honors = page.locator('#tl')
  await expect(honors).toContainText('四川省三等奖')
  await expect(honors).toContainText('西部赛区三等奖')
  await expect(honors).toContainText('全国总决赛优秀奖 ×2、省级二等奖 ×2')
  for (const path of ROUTES) {
    await page.goto(path)
    const content = await page.locator('body').textContent()
    expect(content).not.toMatch(/900\+|国家二等奖|\b1[3-9]\d{9}\b|[A-Z]:\\|192\.168\.\d+\.\d+/)
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
  }
})

test('capability card links to the matching project filter', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#cap-iot')
  await expect(card.getByRole('link', { name: /OpenHomeGuard/ })).toBeVisible()
  await card.locator('.cm-n').click()
  await expect(page).toHaveURL(/\/works\/?\?d=iot$/)
  await expect(page.getByRole('button', { name: /物联网/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#work-list a[href="/works/openhomeguard"]')).toBeVisible()
  await expect(page.locator('#work-list a[href="/works/jetson-industrial"]')).toBeHidden()
  await page.getByRole('button', { name: /全部/ }).click()
  await expect(page.locator('#work-list > li:not([hidden])')).toHaveCount(17)
})

test('every project page shows the resume-style overview', async ({ page }) => {
  for (const path of ROUTES.filter((r) => r.startsWith('/works/'))) {
    await page.goto(path)
    const ov = page.locator('.overview')
    for (const label of ['做什么', '解决的问题', '我的工作', '技术栈', '结果']) {
      await expect(ov.locator('dt', { hasText: label })).toHaveCount(1)
    }
    expect(await ov.locator('.pc-out li').count()).toBeGreaterThan(0)
  }
})

test('unverified embellishments never come back', async ({ page }) => {
  for (const path of ['/', '/works', '/works/ros-shooter', '/works/sentry', '/works/deskdock', '/works/openhomeguard', '/resume']) {
    await page.goto(path)
    const text = (await page.locator('body').textContent()) ?? ''
    expect(text).not.toMatch(/112\.5|118\.4|拦截 ?8 次|v1–v14|十四轮|SM4|ESP32-S3|FreeRTOS|13\/13/)
  }
})

test('about links the web-safe portrait and public resume', async ({ page, request }) => {
  await page.goto('/about')
  const portrait = page.getByRole('img', { name: '刘烨德证件照' })
  await expect(portrait).toBeVisible()
  expect(await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  const resume = await page.getByRole('link', { name: /下载公开简历/ }).getAttribute('href')
  expect(resume).not.toBeNull()
  const res = await request.get(resume!)
  expect(res.ok()).toBe(true)
  expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-')
})

test('QAM lab: simulated BER is close to theory at 10 dB', async ({ page }) => {
  await page.goto('/lab/qam')
  const row = page.locator('table.readout tbody tr').first()
  await expect(row).toBeVisible()
  const [sim, th] = await row.locator('td').allInnerTexts()
  const a = parseFloat(sim)
  const b = parseFloat(th)
  expect(Math.abs(a - b) / b).toBeLessThan(0.15)
})

test('letterbox lab: wrong formula shows a non-zero error', async ({ page }) => {
  await page.goto('/lab/letterbox')
  await page.getByRole('button', { name: '漏减 padding' }).click()
  await expect(page.locator('.lb-read td.warn')).toBeVisible()
})

test('mobile menu opens and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  await page.locator('.nav-mob summary').click()
  await page.locator('.nav-mob a[href="/lab"]').click()
  await expect(page).toHaveURL(/\/lab$/)
})

test('home gallery: horizontal only when cards fit, never scroll-trapped', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only')
  for (const [w, h] of [[1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h })
    await page.goto('/')
    const gallery = page.locator('.gallery')
    await expect(gallery).toHaveAttribute('data-mode', /^(h|v)$/)
    const mode = await gallery.getAttribute('data-mode')
    const trapped = await page.$$eval('.g-track > li', (lis) => lis.some((li) => li.scrollHeight > li.clientHeight + 1))
    expect(trapped).toBe(false)
    if (mode === 'h') {
      const before = await page.locator('.g-track').evaluate((el) => getComputedStyle(el).transform)
      await gallery.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY + 800))
      await expect.poll(() => page.locator('.g-track').evaluate((el) => getComputedStyle(el).transform)).not.toBe(before)
    }
    if (w === 1440) expect(mode).toBe('h')
  }
})
