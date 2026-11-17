import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { missingEnglish } from '../../src/lib/missing-english'
import { langOf, localize, stripLang } from '../../src/i18n'
import { zh } from '../../src/i18n/zh'
import { en } from '../../src/i18n/en'

describe('missingEnglish', () => {
  it('passes when every Chinese entry has an English body', () => {
    expect(missingEnglish(['a', 'b'], [{ id: 'a', body: 'x' }, { id: 'b', body: 'y' }])).toEqual({ missing: [], orphan: [] })
  })
  it('lists entries with no English file or an empty one', () => {
    expect(missingEnglish(['a', 'b', 'c'], [{ id: 'a', body: 'x' }, { id: 'c', body: '  \n' }]).missing).toEqual(['b', 'c'])
  })
  it('lists English files that have no Chinese entry', () => {
    expect(missingEnglish(['a'], [{ id: 'a', body: 'x' }, { id: 'zz', body: 'y' }]).orphan).toEqual(['zz'])
  })
  it('holds for the real content folders', () => {
    const ids = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))
    const enBodies = ids('src/content/works-en').map((id) => ({ id, body: readFileSync(`src/content/works-en/${id}.md`, 'utf8') }))
    expect(missingEnglish(ids('src/content/works'), enBodies)).toEqual({ missing: [], orphan: [] })
  })
})

describe('locale paths', () => {
  it('detects the language from the path', () => {
    expect(langOf('/')).toBe('zh')
    expect(langOf('/works/aim-k230')).toBe('zh')
    expect(langOf('/en')).toBe('en')
    expect(langOf('/en/works/aim-k230')).toBe('en')
    expect(langOf('/english')).toBe('zh')
  })
  it('maps a page to the same page in the other language', () => {
    expect(localize('/', 'en')).toBe('/en/')
    expect(localize('/works/aim-k230', 'en')).toBe('/en/works/aim-k230')
    expect(localize('/en/works/aim-k230', 'zh')).toBe('/works/aim-k230')
    expect(localize('/en/', 'zh')).toBe('/')
    expect(localize('/works?c=ai-apps', 'en')).toBe('/en/works?c=ai-apps')
    expect(stripLang('/en')).toBe('/')
  })
})

describe('dictionaries', () => {
  const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]))
  it('have the same keys in both languages', () => {
    expect(keys(en).sort()).toEqual(keys(zh).sort())
  })
  it('keep Chinese out of the English dictionary', () => {
    const strings = JSON.stringify(en, (_, v) => (typeof v === 'function' ? v(3, 'x') : v))
    expect(strings).not.toMatch(/[\u4e00-\u9fff]/)
  })
})
