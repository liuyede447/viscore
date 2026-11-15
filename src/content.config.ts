import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

/**
 * 内容约束：
 * - status 只能取下面的枚举，页面按真实状态显示。
 * - verified=false 的条目在构建时被过滤，不会出现在网站上。
 * - metrics 的 context 必须写清楚硬件 / 数据集 / 口径。
 * - 事实来源（本机文件路径）只记在本地 content-sources.local.md，不进前端。
 */
export const WORK_STATUS = ['completed', 'in-progress', 'paused', 'historical', 'exploration'] as const
export const WORK_TRACK = ['vision', 'embedded', 'robotics', 'software', 'modeling'] as const

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    period: z.string(),
    status: z.enum(WORK_STATUS),
    track: z.enum(WORK_TRACK),
    role: z.string(),
    team: z.string().optional(),
    stack: z.array(z.string()),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    verified: z.boolean(),
    award: z.string().optional(),
    metrics: z.array(z.object({ value: z.string(), label: z.string(), context: z.string() })).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
  }),
})

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    topic: z.enum(['边缘部署', '嵌入式', '通信', '计算机视觉', '机器人', '工具与方法']),
    tags: z.array(z.string()).default([]),
    created: z.coerce.date(),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
    related: z.array(z.string()).default([]),
  }),
})

export const collections = { works, notes }
