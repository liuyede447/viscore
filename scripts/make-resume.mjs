// 从网站的 /resume 页面导出公开版简历 PDF（不含电话）。
// 用法：先 npm run build，再 npm run preview -- --port 4330，然后 node scripts/make-resume.mjs
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = process.env.BASE ?? 'http://localhost:4330'
const out = 'public/resume/liu-yede.pdf'
mkdirSync('public/resume', { recursive: true })

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
await page.goto(`${base}/resume`, { waitUntil: 'networkidle' })
await page.emulateMedia({ media: 'print' })
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
await browser.close()
console.log('wrote', out)
