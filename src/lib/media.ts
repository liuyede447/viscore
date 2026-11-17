import type { ImageMetadata } from 'astro'
import { WORK_MEDIA } from '@/data/work-media'

/**
 * 项目配图，两个来源，先到先得：
 *
 * 1. src/data/work-media.ts —— scripts/make-work-media.py 处理好的成品（裁剪、加展示框、带中英图注），
 *    文件在 public/images/works/<id>/。
 * 2. src/assets/works/<id>/ —— 之后补照片用的免配置目录：把图丢进去就出现，不用改代码。
 *    名叫 cover 的做封面（没有就用第一张），其余按文件名顺序进"过程"画廊；
 *    文件名去掉开头的序号就是图注（`02-RViz 建图.png` → "RViz 建图"），相机默认名不显示图注。
 *    构建时由 astro:assets 压缩并带上宽高。
 *
 * 同一个项目两处都有图时，封面用第 1 种，画廊把两处的图接在一起。
 */
export type Pic = {
  /** public 下的成品路径；和 asset 二选一 */
  src?: string
  /** src/assets 里的原图，交给 astro:assets 处理 */
  asset?: ImageMetadata
  width: number
  height: number
  zh: string
  en: string
  /** 半宽：小图、竖图和接近方形的图 */
  half: boolean
}
export type WorkMedia = { cover: Pic | null; shots: Pic[] }

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/works/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', { eager: true })
const dropped = new Map<string, { name: string; img: ImageMetadata }[]>()
for (const [path, mod] of Object.entries(files)) {
  const m = path.match(/\/works\/([^/]+)\/([^/]+)\.[^.]+$/)
  if (!m) continue
  const list = dropped.get(m[1]) ?? []
  list.push({ name: m[2], img: mod.default })
  dropped.set(m[1], list)
}

function caption(name: string) {
  const s = name.replace(/^\d+[\s._-]*/, '').trim()
  if (s.toLowerCase() === 'cover') return ''
  // 相机、截图工具和聊天软件的默认文件名不是图注
  return /^((img|dsc|pxl|mvimg|mmexport|screenshot|微信图片|屏幕截图|截图)[\s._-]*)?[\d\s._()-]*$/i.test(s) ? '' : s
}
const fromAsset = (f: { name: string; img: ImageMetadata }): Pic => ({
  asset: f.img,
  width: f.img.width,
  height: f.img.height,
  zh: caption(f.name),
  en: '',
  half: f.img.width / f.img.height < 1.25,
})

export function workMedia(id: string): WorkMedia {
  const made = (WORK_MEDIA[id] ?? []).map((m) => ({ ...m, half: m.role === 'small' || m.width / m.height < 1.25 }))
  const list = [...(dropped.get(id) ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true }))
  const named = list.find((f) => f.name.toLowerCase() === 'cover')
  const rest = list.filter((f) => f !== named)
  const madeCover = made.find((m) => m.role === 'cover')
  // 手放的 cover 优先；否则用成品封面；都没有时用免配置目录的第一张
  const firstAsCover = !named && !madeCover ? rest.shift() : undefined
  const cover = named ? fromAsset(named) : (madeCover ?? (firstAsCover ? fromAsset(firstAsCover) : null))
  return { cover, shots: [...made.filter((m) => m.role !== 'cover'), ...rest.map(fromAsset)] }
}
