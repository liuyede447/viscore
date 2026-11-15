import { expect, test } from '@playwright/test'

const ROUTES = [
  '/',
  '/works',
  '/works/jetson-industrial',
  '/works/qpc-yolo26',
  '/works/dual-rover',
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

test('no unverified award text leaks into pages', async ({ page }) => {
  for (const path of ['/', '/about', '/works']) {
    await page.goto(path)
    const text = await page.locator('body').innerText()
    expect(text).not.toContain('获奖') // 待确认奖项的占位标题都含"获奖"
    expect(text).not.toMatch(/900\+|国家二等奖|西部赛区三等奖/)
  }
})

test('works filter hides other tracks', async ({ page }) => {
  await page.goto('/works')
  await page.getByRole('button', { name: '嵌入式' }).click()
  const visible = page.locator('#work-list > li:not([hidden])')
  await expect(visible).toHaveCount(2)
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
