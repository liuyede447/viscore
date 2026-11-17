/** 纯函数：列出缺英文正文、或英文正文没有对应中文条目的 slug。构建（src/lib/content.ts）和单元测试都用它 */
export function missingEnglish(zhIds: string[], en: { id: string; body?: string }[]) {
  const has = new Map(en.map((e) => [e.id, (e.body ?? '').trim().length > 0]))
  const missing = zhIds.filter((id) => !has.get(id))
  const orphan = en.map((e) => e.id).filter((id) => !zhIds.includes(id))
  return { missing, orphan }
}
