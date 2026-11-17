import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

/**
 * 内容约束：
 * - 卡片短版四块：一句话简介 / 我的职责（最多 3 条）/ 难点（一句）/ 成果（第一条是主成果）。
 * - 每个中文字段都有成对的英文字段，缺一个构建就失败，不做"英文缺失时显示中文"的兜底。
 * - 详情页长文：中文是本文件正文，英文在 src/content/works-en/<slug>.md，slug 必须一致（见 src/lib/content.ts）。
 * - verified=false 的条目在构建时被过滤。metrics 的 context 必须写清楚口径。
 */
export const WORK_STATUS = ['completed', 'in-progress', 'paused', 'historical', 'exploration'] as const
export const WORK_DOMAIN = ['vision', 'embedded', 'iot', 'robotics', 'ai', 'software', 'modeling'] as const
export const WORK_CATEGORY = ['vision-edge', 'robotics-embedded', 'ai-apps', 'modeling-research'] as const
export const WORK_TIER = ['featured', 'more'] as const

const text = z.string().trim().min(1)
const HAN = /[一-鿿]/

const works = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works' }),
  schema: z
    .object({
      title: text,
      titleEn: text,
      summary: text,
      summaryEn: text,
      challenge: text.optional(),
      challengeEn: text.optional(),
      contributions: z.array(text).min(1).max(3),
      contributionsEn: z.array(text).min(1).max(3),
      outcome: z.array(text).min(1).max(2),
      outcomeEn: z.array(text).min(1).max(2),
      period: text,
      periodEn: text,
      status: z.enum(WORK_STATUS),
      /** 作品页的筛选只用 category；一个项目只归一个主类 */
      category: z.enum(WORK_CATEGORY),
      tier: z.enum(WORK_TIER),
      /** 封面配色和能力地图用 */
      domains: z.array(z.enum(WORK_DOMAIN)).min(1),
      role: text,
      roleEn: text,
      team: text.optional(),
      teamEn: text.optional(),
      award: text.optional(),
      awardEn: text.optional(),
      stack: z.array(text).min(1),
      /** stack 里有中文词时必填，条数和 stack 一致 */
      stackEn: z.array(text).optional(),
      order: z.number(),
      verified: z.boolean(),
      metrics: z
        .array(z.object({ value: text, valueEn: text.optional(), label: text, labelEn: text, context: text, contextEn: text }))
        .max(3)
        .default([]),
      links: z.array(z.object({ label: text, labelEn: text, href: z.url() })).default([]),
    })
    .superRefine((d, ctx) => {
      const issue = (message: string) => ctx.addIssue({ code: 'custom', message })
      for (const k of ['challenge', 'team', 'award'] as const) {
        if (!!d[k] !== !!d[`${k}En`]) issue(`${k} 和 ${k}En 必须同时填写或同时留空`)
      }
      if (d.contributions.length !== d.contributionsEn.length) issue('contributions 和 contributionsEn 条数不一致')
      if (d.outcome.length !== d.outcomeEn.length) issue('outcome 和 outcomeEn 条数不一致')
      if (d.stack.some((s) => HAN.test(s)) && !d.stackEn) issue('stack 里有中文，必须提供 stackEn')
      if (d.stackEn && d.stackEn.length !== d.stack.length) issue('stack 和 stackEn 条数不一致')
      for (const m of d.metrics) if (HAN.test(m.value) && !m.valueEn) issue(`指标 ${m.value} 含中文，必须提供 valueEn`)
      for (const [k, v] of Object.entries(d)) {
        if (k.endsWith('En') && HAN.test(JSON.stringify(v))) issue(`${k} 里还有中文`)
      }
      for (const m of d.metrics) if (HAN.test(`${m.valueEn ?? ''}${m.labelEn}${m.contextEn}`)) issue(`指标 ${m.value} 的英文字段里还有中文`)
      for (const l of d.links) if (HAN.test(l.labelEn)) issue(`链接 ${l.label} 的 labelEn 里还有中文`)
    }),
})

/** 详情页英文长文。只有正文，没有 frontmatter */
const worksEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/works-en' }),
  schema: z.object({}),
})

export const collections = { works, 'works-en': worksEn }
