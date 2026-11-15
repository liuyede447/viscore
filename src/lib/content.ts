import { getCollection, type CollectionEntry } from 'astro:content'

export type Work = CollectionEntry<'works'>
export type Note = CollectionEntry<'notes'>

/** 只返回已核实的作品，按 order 排序 */
export async function getWorks() {
  const all = await getCollection('works', (w) => w.data.verified)
  return all.sort((a, b) => a.data.order - b.data.order)
}

/** 只返回非草稿笔记，按更新时间倒序 */
export async function getNotes() {
  const all = await getCollection('notes', (n) => !n.data.draft)
  return all.sort((a, b) => b.data.updated.valueOf() - a.data.updated.valueOf())
}

export function formatDate(d: Date) {
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

/** 粗略阅读时长：中文按 400 字/分钟 */
export function readingMinutes(body: string | undefined) {
  if (!body) return 1
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/[#>*`|-]/g, '')
  return Math.max(1, Math.round(text.length / 400))
}
