import type { Bi } from '@/i18n'

export const SITE = {
  name: 'VISCORE',
  owner: '刘烨德',
  ownerEn: 'Liu Yede',
  url: 'https://viscore.top',
  links: [
    { label: { zh: 'GitHub', en: 'GitHub' }, href: 'https://github.com/liuyede447' },
    { label: { zh: 'ORCID', en: 'ORCID' }, href: 'https://orcid.org/0009-0004-1760-860X' },
    { label: { zh: '邮箱', en: 'Email' }, href: 'mailto:liuyede0718@gmail.com' },
  ] as { label: Bi; href: string }[],
  resume: '/resume',
  portrait: '/images/liu-yede-suit.webp',
}

/** 导航文字在字典 nav.<key> 里 */
export const NAV = [
  { href: '/', key: 'home' },
  { href: '/works', key: 'works' },
  { href: '/research', key: 'research' },
  { href: '/about', key: 'about' },
  { href: '/resume', key: 'resume' },
] as const

/** 三份按投递方向排版的单页简历（PDF 本身是中文）。pdf 和 preview 在 public/resume 下，preview 是 PDF 第一页的渲染图 */
export const RESUMES: { id: string; name: Bi; focus: Bi; pdf: string; preview: string; file: string; size: string }[] = [
  {
    id: 'vision',
    name: { zh: '视觉开发', en: 'Vision Development' },
    focus: { zh: '检测模型训练、TensorRT 端侧部署、K230 与 Jetson 上的视觉链路。', en: 'Detection model training, on-device TensorRT deployment, and vision pipelines on K230 and Jetson.' },
    pdf: '/resume/vision.pdf',
    preview: '/resume/vision.webp',
    file: '刘烨德_视觉开发简历.pdf',
    size: '242 KB',
  },
  {
    id: 'embedded-ai',
    name: { zh: '嵌入式 AI', en: 'Embedded AI' },
    focus: { zh: '板端视觉与控制、串口协议、ROS 无人车联调。', en: 'On-board vision and control, serial protocols, and ROS rover integration.' },
    pdf: '/resume/embedded-ai.pdf',
    preview: '/resume/embedded-ai.webp',
    file: '刘烨德_嵌入式AI简历.pdf',
    size: '252 KB',
  },
  {
    id: 'ai-app',
    name: { zh: 'AI 应用', en: 'AI Applications' },
    focus: { zh: '数据建模、Agent 与桌面软件开发。', en: 'Data modelling, agents and desktop software.' },
    pdf: '/resume/ai-app.pdf',
    preview: '/resume/ai-app.webp',
    file: '刘烨德_AI应用简历.pdf',
    size: '246 KB',
  },
]

/** 封面配色按 domain 取；页面上的分类文字用字典里的 category */
export const DOMAINS = ['vision', 'embedded', 'iot', 'robotics', 'ai', 'software', 'modeling'] as const
export type Domain = (typeof DOMAINS)[number]
