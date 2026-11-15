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
  integrations: [react(), mdx(), sitemap({ filter: (page) => !page.includes('/dev/') })],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: 'github-dark-dimmed', wrap: false },
  },
  vite: {
    build: { chunkSizeWarningLimit: 1200 },
  },
})
