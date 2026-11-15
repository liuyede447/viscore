// 从实际渲染的 3D 人物截一张静态海报，用于加载占位、无 WebGL、省流量和减少动态效果。
// 用法：先 npm run build && npm run preview -- --port 4322，再 node scripts/make-poster.mjs
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const url = process.env.POSTER_URL ?? 'http://localhost:4322/'
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
await page.emulateMedia({ reducedMotion: 'reduce' }) // 关闭入场扫描，直接得到静止正面
await page.goto(url)
const el = page.locator('.avatar').first()
await el.scrollIntoViewIfNeeded()
await page.waitForSelector('.avatar[data-ready="true"]', { timeout: 60_000 })
await page.addStyleTag({ content: 'html,body,.hero,.graticule{background:transparent!important}' })
await page.waitForTimeout(1500)
const png = await el.locator('canvas').screenshot({ omitBackground: true })
await sharp(png).resize({ width: 720 }).webp({ quality: 82, alphaQuality: 90 }).toFile('public/images/avatar-poster.webp')
console.log('poster written')
await browser.close()
