// 生成 1200×630 的分享预览图（og.png）：截取首页首屏。需先启动 preview（端口 4322）。
import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(process.env.OG_URL ?? 'http://localhost:4322/')
await page.waitForSelector('.avatar[data-ready="true"], .avatar[data-tier="poster"]', { timeout: 60_000 })
await page.addStyleTag({ content: '.hdr,.trace,.hero-strip,.hero-cta{display:none!important}.hero{padding-top:40px!important}' })
await page.waitForTimeout(1200)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
console.log('og.png written')
