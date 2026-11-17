import { getCollection, type CollectionEntry } from 'astro:content'
import type { Lang } from '@/i18n'
import { missingEnglish } from './missing-english'

export type Work = CollectionEntry<'works'>
export type WorkEn = CollectionEntry<'works-en'>

let cache: Promise<{ works: Work[]; en: Map<string, WorkEn> }> | undefined
async function load() {
  const all = (await getCollection('works', (w) => w.data.verified)).sort((a, b) => a.data.order - b.data.order)
  const en = await getCollection('works-en')
  const { missing, orphan } = missingEnglish(all.map((w) => w.id), en)
  if (missing.length || orphan.length) {
    throw new Error(
      [
        missing.length && `缺英文正文（src/content/works-en/<slug>.md）：${missing.join(', ')}`,
        orphan.length && `英文正文没有对应的中文条目：${orphan.join(', ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
    )
  }
  return { works: all, en: new Map(en.map((e) => [e.id, e])) }
}

/** 只返回已核实的作品，按 order 排序。任何一条缺英文正文都会让构建失败 */
export async function getWorks() {
  return (await (cache ??= load())).works
}
export async function getWorkEn(id: string) {
  return (await (cache ??= load())).en.get(id)!
}

/** 按语言取出卡片和详情页要显示的字段，页面里不再出现 xxxEn */
export function view(w: Work, lang: Lang) {
  const d = w.data
  const en = lang === 'en'
  return {
    id: w.id,
    title: en ? d.titleEn : d.title,
    summary: en ? d.summaryEn : d.summary,
    challenge: en ? d.challengeEn : d.challenge,
    contributions: en ? d.contributionsEn : d.contributions,
    outcome: en ? d.outcomeEn : d.outcome,
    period: en ? d.periodEn : d.period,
    role: en ? d.roleEn : d.role,
    team: en ? d.teamEn : d.team,
    award: en ? d.awardEn : d.award,
    stack: en ? (d.stackEn ?? d.stack) : d.stack,
    metrics: d.metrics.map((m) => ({ value: en ? (m.valueEn ?? m.value) : m.value, label: en ? m.labelEn : m.label, context: en ? m.contextEn : m.context })),
    links: d.links.map((l) => ({ label: en ? l.labelEn : l.label, href: l.href })),
    status: d.status,
    category: d.category,
    tier: d.tier,
  }
}
export type WorkView = ReturnType<typeof view>
