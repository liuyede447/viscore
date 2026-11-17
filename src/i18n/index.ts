import { zh } from './zh'
import { en } from './en'

export type Lang = 'zh' | 'en'
export type Dict = typeof zh
/** 成对的中英文字。数据文件里的文字都用这个类型，漏写英文过不了类型检查 */
export type Bi = { zh: string; en: string }

export const LANGS: Lang[] = ['zh', 'en']
export const HTML_LANG: Record<Lang, string> = { zh: 'zh-CN', en: 'en' }

/** 英文页面都在 /en 前缀下，中文路径不带前缀 */
export const langOf = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'zh')
/** 去掉语言前缀后的路径，始终以 / 开头 */
export const stripLang = (pathname: string) => pathname.replace(/^\/en(?=\/|$)/, '') || '/'
/** 把站内路径换成指定语言的版本（保留查询串和锚点） */
export const localize = (path: string, lang: Lang) => {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const bare = stripLang(path)
  return lang === 'en' ? (bare === '/' ? '/en/' : `/en${bare}`) : bare
}

export function useI18n(astro: { url: URL }) {
  const lang = langOf(astro.url.pathname)
  return {
    lang,
    t: (lang === 'en' ? en : zh) as Dict,
    /** 站内链接 */
    href: (path: string) => localize(path, lang),
    pick: (b: Bi) => b[lang],
    other: (lang === 'en' ? 'zh' : 'en') as Lang,
  }
}
