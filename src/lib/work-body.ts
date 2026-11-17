import type { Lang } from '@/i18n'

/**
 * 详情页正文的后处理（输入是 Markdown 渲染出的 HTML）：
 * 1. 行内代码里的数据流（`A → B → C`）改成一行横向流程，窄屏自动换行；
 * 2. 表格包一层可横向滚动的容器；
 * 3. 英文页里的站内链接补上 /en 前缀；
 * 4. 把最后的"技术记录"小节切出来，页面把它放进默认折叠的 <details>，项目图片插在它前面。
 */
const TECH = /<h2 id="[^"]*">(?:技术记录|Technical notes)<\/h2>/
const ARROW = /\s*(→|⇄)\s*/

const flow = (text: string) =>
  `<span class="flow">${text
    .split(ARROW)
    .map((part) => (part === '→' || part === '⇄' ? `<b>${part}</b>` : `<i>${part}</i>`))
    .join('')}</span>`

export function workBody(html: string, lang: Lang) {
  let out = html
    .replace(/<code>([^<]*(?:→|⇄)[^<]*)<\/code>/g, (_, text: string) => flow(text))
    .replace(/<p>(<span class="flow">(?:(?!<\/p>).)*<\/span>)<\/p>/gs, '<div class="flow-row">$1</div>')
    .replace(/<table>/g, '<div class="tbl"><table>')
    .replace(/<\/table>/g, '</table></div>')
  if (lang === 'en') out = out.replace(/href="\/(?!en\/)(works|research|about|resume)\b/g, 'href="/en/$1')
  const m = out.match(TECH)
  if (!m || m.index === undefined) return { main: out, tech: '' }
  return { main: out.slice(0, m.index), tech: out.slice(m.index + m[0].length) }
}
