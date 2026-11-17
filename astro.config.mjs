// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { unified } from '@astrojs/markdown-remark'

export default defineConfig({
  site: 'https://viscore.top',
  output: 'static',
  trailingSlash: 'ignore',
  // 中文是默认语言、路径不带前缀；英文页面在 /en 下（src/pages/en/）
  i18n: { defaultLocale: 'zh', locales: ['zh', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/dev/') && !/\/404\/?$/.test(page),
      i18n: { defaultLocale: 'zh', locales: { zh: 'zh-CN', en: 'en' } },
    }),
  ],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: 'github-dark-dimmed', wrap: false },
  },
  vite: {
    build: { chunkSizeWarningLimit: 1200 },
  },
})
